import json
import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'server'))
from public_notice_apis import collect_other, parse_page, normalize_item, PROVIDERS, iso_date, load_keys
from refresh_notices import application_period, category, relevant


class PublicApiTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.path=Path(self.temp.name)/'keys.json'
        self.path.write_text(json.dumps({p['key']:'test-only-secret' for p in PROVIDERS}),encoding='utf-8')
        self.env=patch.dict(os.environ,{p['key']:'test-only-secret' for p in PROVIDERS})
        self.env.start()

    def tearDown(self):
        self.env.stop();self.temp.cleanup()

    def collect(self,previous=None,**kwargs):
        return collect_other(previous,self.path,'2026-11-16T09:00:00+09:00',application_period,category,relevant,sleep=lambda _:None,**kwargs)

    def row(self,id):
        if id=='kstartup':return {'biz_pbanc_nm':'2026 AI 창업 경진대회 모집','biz_aply_url':'https://example.org/notice?id=1','pbanc_rcpt_bgng_dt':'20261101','pbanc_rcpt_end_dt':'20261201','rcrt_prgs_yn':'Y'}
        if id=='mss':return {'title':'2026 반도체 지원사업 모집','viewUrl':'https://example.org/notice?id=2','applicationStartDate':'2026-11-01','applicationEndDate':'2026-12-02'}
        return {'subject':'2026 인공지능 연구개발 사업공고','viewUrl':'https://example.org/notice?id=3','pressDt':'2026-11-12'}

    def test_common_key_reaches_all_three_apis(self):
        self.path.write_text(json.dumps({"DATA_GO_KR_SERVICE_KEY":"common-test-key"}),encoding='utf-8')
        with patch.dict(os.environ,{},clear=True):
            self.assertEqual(set(load_keys(self.path).values()),{'common-test-key'})
            received=[]
            def fetch(provider,key,page):
                received.append((provider['id'],key))
                return [self.row(provider['id'])],1
            result=self.collect(fetch=fetch)
        self.assertEqual(len(received),3)
        self.assertTrue(all(key=='common-test-key' for _,key in received))
        self.assertEqual(result['status'],'verified')
        self.assertNotIn('common-test-key',json.dumps(result))

    def test_provider_override_and_environment_precedence(self):
        self.path.write_text(json.dumps({'DATA_GO_KR_SERVICE_KEY':'file-common','MSS_SERVICE_KEY':'file-mss','MSIT_SERVICE_KEY':'   '}),encoding='utf-8')
        with patch.dict(os.environ,{'DATA_GO_KR_SERVICE_KEY':'env-common','KSTARTUP_SERVICE_KEY':'env-kstartup'},clear=True):
            keys=load_keys(self.path)
        self.assertEqual(keys['KSTARTUP_SERVICE_KEY'],'env-kstartup')
        self.assertEqual(keys['MSS_SERVICE_KEY'],'file-mss')
        self.assertEqual(keys['MSIT_SERVICE_KEY'],'env-common')

    def test_all_providers_and_unknown_period(self):
        result=self.collect(fetch=lambda p,k,n:([self.row(p['id'])],1))
        self.assertEqual(result['status'],'verified')
        self.assertEqual(len(result['notices']),3)
        by={x['providerId']:x for x in result['notices']}
        self.assertEqual(by['kstartup']['endsAt'],'2026-12-01')
        self.assertEqual(by['mss']['endsAt'],'2026-12-02')
        self.assertIsNone(by['msit']['endsAt'])
        self.assertEqual(by['msit']['status'],'unknown')
        self.assertEqual(by['msit']['dateNote'],'모집기간 확인 필요')
        self.assertNotIn('test-only-secret',json.dumps(result))

    def test_missing_keys_do_not_make_requests(self):
        with patch.dict(os.environ,{p['key']:'' for p in PROVIDERS}):
            def forbidden(*args):raise AssertionError('must not fetch')
            result=self.collect(fetch=forbidden)
        self.assertEqual(result['status'],'pending')
        self.assertEqual(len(result['apiProviders']),3)
        self.assertTrue(all(p['status']=='missing-key' for p in result['apiProviders']))

    def test_failure_preserves_unexpired_previous_and_redacts_key(self):
        previous={'notices':[{'title':'기존 AI 모집','providerId':'kstartup','endsAt':'2026-12-01'}, {'title':'마감 공지','providerId':'mss','endsAt':'2026-01-01'}]}
        def failed(*args):raise RuntimeError('URL?serviceKey=test-only-secret')
        result=self.collect(previous,fetch=failed)
        self.assertEqual(len(result['notices']),1)
        self.assertEqual(result['status'],'partial')
        self.assertNotIn('test-only-secret',json.dumps(result))
        self.assertEqual(len(result['errors']),3)

    def test_pagination_and_missing_dates_never_use_registration_date(self):
        calls=[]
        def fetch(p,k,page):
            calls.append((p['id'],page))
            return [self.row(p['id'])],51
        result=self.collect(fetch=fetch,max_pages=2)
        self.assertEqual(len(calls),6)
        self.assertEqual([x['pageCount'] for x in result['apiProviders']],[2,2,2])
        self.assertTrue(all(not x['endsAt'] for x in result['notices'] if x['providerId']=='msit'))

    def test_api_actual_page_size_overrides_requested_page_size(self):
        def fetch(provider,key,page):
            return [self.row(provider['id'])]*10,30
        result=self.collect(fetch=fetch)
        self.assertEqual([p['pageCount'] for p in result['apiProviders']],[3,3,3])
        self.assertEqual([p['scannedCount'] for p in result['apiProviders']],[30,30,30])
        self.assertTrue(all(not p.get('limitReached') for p in result['apiProviders']))

    def test_parsers_empty_and_authentication_errors(self):
        self.assertEqual(parse_page('{"data":[],"matchCount":0}'),([],0))
        rows,total=parse_page('<response><header><resultCode>00</resultCode></header><body><items><item><title>AI 모집</title><viewUrl>https://example.org/1</viewUrl></item></items><totalCount>1</totalCount></body></response>')
        self.assertEqual(total,1);self.assertEqual(rows[0]['title'],'AI 모집')
        self.assertEqual(parse_page('<response><header><resultCode>00</resultCode></header><body><items/><totalCount>0</totalCount></body></response>'),([],0))
        for payload in ['{"error":"bad key"}', '{"error":"bad key","data":[]}', '{"status_code":401,"data":[]}', '<response><header><resultCode>30</resultCode></header></response>', '<html>Access denied</html>']:
            with self.assertRaises(ValueError):parse_page(payload)

    def test_invalid_expired_dates_and_unsafe_links(self):
        for bad in ['20260230','2026-13-01','2026111']:
            self.assertIsNone(iso_date(bad))
        row=self.row('kstartup');row['pbanc_rcpt_end_dt']='20260101'
        # Contradictory ranges remain unknown, rather than inventing a corrected date.
        item=normalize_item(PROVIDERS[0],row,application_period,category,relevant,'2026-11-16')
        self.assertEqual(item['status'],'unknown')
        row['pbanc_rcpt_bgng_dt']='20250101'
        self.assertIsNone(normalize_item(PROVIDERS[0],row,application_period,category,relevant,'2026-11-16'))
        row=self.row('kstartup');row['biz_aply_url']='javascript:alert(1)'
        self.assertIsNone(normalize_item(PROVIDERS[0],row,application_period,category,relevant,'2026-11-16'))


class ApiCoverageTests(unittest.TestCase):
    setUp=PublicApiTests.setUp
    tearDown=PublicApiTests.tearDown
    collect=PublicApiTests.collect
    row=PublicApiTests.row
    def test_msit_actual_ten_row_pages_are_not_cut_off_at_two_hundred(self):
        def fetch(provider,key,page):
            if provider['id']=='msit':return [self.row('msit')]*10,2010
            return [self.row(provider['id'])],1
        result=self.collect(fetch=fetch)
        record=next(p for p in result['apiProviders'] if p['id']=='msit')
        self.assertEqual(record['pageCount'],201)
        self.assertEqual(record['scannedCount'],2010)
        self.assertFalse(record.get('limitReached',False))
    def test_publication_alias_does_not_use_application_start(self):
        row=self.row('kstartup');row['reg_dt']='2026-11-10 12:00:00'
        item=normalize_item(PROVIDERS[0],row,application_period,category,relevant,'2026-11-16')
        self.assertEqual(item['publishedAt'],'2026-11-10')
        self.assertEqual(item['startsAt'],'2026-11-01')
    def test_mss_date_query_uses_documented_registration_range(self):
        import public_notice_apis as api
        from urllib.parse import urlsplit,parse_qs
        class Response:
            def __enter__(self):return self
            def __exit__(self,*args):pass
            def read(self,*args):return b'{"data":[],"matchCount":0}'
        with patch.object(api,'urlopen',return_value=Response()) as request:
            api.fetch_page(PROVIDERS[1],'test-only-key',1)
        query=parse_qs(urlsplit(request.call_args.args[0].full_url).query)
        today=api.datetime.now(api.KST).date()
        self.assertEqual(query['startDate'],[api.cutoff(today).isoformat()])
        self.assertEqual(query['endDate'],[today.isoformat()])

class ApiRegistrationRangeTests(unittest.TestCase):
    def test_mss_request_range_survives_normalization_and_archive(self):
        import public_notice_apis as api
        from notice_archive import retain
        import tempfile
        class Response:
            def __enter__(self):return self
            def __exit__(self,*args):pass
            def read(self,*args):return b'{"data":[{"title":"AI support","viewUrl":"https://example.org/1","itemId":"1"}],"matchCount":1}'
        with patch.object(api,'urlopen',return_value=Response()):
            rows,total=api.fetch_page(PROVIDERS[1],'test-only-key',1)
        today=api.datetime.now(api.KST).date().isoformat()
        item=api.normalize_item(PROVIDERS[1],rows[0],application_period,category,lambda *args:True,today)
        self.assertIsNone(item['publishedAt'])
        self.assertEqual(item['publicationRange']['basis'],'official-api-registration-query')
        with tempfile.TemporaryDirectory() as directory:
            result=retain(Path(directory),{'id':'other'},{'status':'verified','checkedAt':today,'notices':[item]},None,today)
        self.assertEqual(len(result['notices']),1)
    def test_kstartup_prefers_the_actual_notice_url(self):
        row={'biz_pbanc_nm':'AI 개발 경진대회 모집','biz_aply_url':'https://example.org/shared-form','detl_pg_url':'https://www.k-startup.go.kr/notice/123','reg_dt':'2026-11-15','pbanc_sn':'123'}
        item=normalize_item(PROVIDERS[0],row,application_period,category,relevant,'2026-11-23')
        self.assertEqual(item['url'],row['detl_pg_url'])
        self.assertEqual(item['externalId'],'123')

class LatestRunRegressionTests(unittest.TestCase):
    def test_initial_registration_field_is_read_as_publication(self):
        row={'biz_pbanc_nm':'AI 반도체 개발 모집','biz_aply_url':'https://example.org/1','fstm_reg_dt':20261120,'reg_dt':'2026-11-22'}
        item=normalize_item(PROVIDERS[0],row,application_period,category,relevant,'2026-11-23')
        self.assertEqual(item['publishedAt'],'2026-11-20')
    def test_mss_zero_results_records_why_each_public_notice_was_excluded(self):
        diagnostics={}
        row={'title':'전통시장 상인 모집','viewUrl':'https://example.org/1'}
        self.assertIsNone(normalize_item(PROVIDERS[1],row,application_period,category,relevant,'2026-11-23',diagnostics))
        self.assertEqual(diagnostics,{'unrelated-or-result':1})
    def test_msit_stops_at_the_old_date_boundary(self):
        calls=[]
        def fetch(provider,key,page):
            calls.append((provider['id'],page))
            day='2026-11-20' if page==1 else '2026-09-01'
            return [{'subject':'AI 연구 공모','pressDt':day,'viewUrl':f'https://example.org/{page}'}],9999
        with tempfile.TemporaryDirectory() as directory,patch.dict(os.environ,{'DATA_GO_KR_SERVICE_KEY':'test-only'}):
            result=collect_other(None,Path(directory)/'missing.json','2026-11-23T09:00:00+09:00',application_period,category,relevant,fetch=fetch,sleep=lambda _:None,max_pages=3)
        msit=next(p for p in result['apiProviders'] if p['id']=='msit')
        self.assertEqual(msit['pageCount'],2)
        self.assertEqual(msit['stopReason'],'publication-window-covered')
        self.assertNotIn(('msit',3),calls)
    def test_later_failure_preserves_new_data_and_redacts_exception(self):
        calls=[]
        def fetch(provider,key,page):
            if page==2:raise TimeoutError('serviceKey=test-only')
            return [{'subject':'AI 연구 공모','pressDt':'2026-11-20','viewUrl':'https://example.org/new','title':'AI 연구 공모','regDate':'2026-11-20','biz_pbanc_nm':'AI 연구 공모','biz_aply_url':'https://example.org/new','fstm_reg_dt':'20261120'}],100
        with tempfile.TemporaryDirectory() as directory,patch.dict(os.environ,{'DATA_GO_KR_SERVICE_KEY':'test-only'}):
            result=collect_other(None,Path(directory)/'missing.json','2026-11-23T09:00:00+09:00',application_period,category,relevant,fetch=fetch,sleep=lambda _:None)
        self.assertEqual(len(result['notices']),3)
        self.assertTrue(all(p['status']=='partial' for p in result['apiProviders']))
        self.assertTrue(all(p['errorCode']=='connection-error' for p in result['apiProviders']))
        self.assertNotIn('test-only',json.dumps(result))

if __name__=='__main__':unittest.main()

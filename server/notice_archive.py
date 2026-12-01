"""Server-side accumulated notice metadata; never downloads remote content."""
import json
from notice_window import within_notice_window
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

def identity(item):
    if item.get('providerId') and item.get('externalId'):
        return 'api:'+item['providerId']+':'+str(item['externalId'])
    parts=urlsplit(item['url'])
    # Only discard the known K2Web presentation parameter, never routing/program ids.
    query=urlencode([(k,v) for k,v in parse_qsl(parts.query,keep_blank_values=True) if k!='layout'])
    return urlunsplit((parts.scheme,parts.netloc,parts.path,query,''))

def retain(root, source, result, previous, today, exclude_pattern=None):
    if source.get('collection') in ('link-only','public-home-list'):
        result.update(notices=[],status='link-only',note=source.get('collectionNote','직접 공지 경로 수집 불가 · 미지원'))
        result.pop('collectionScope',None)
        return result
    path=root/'db'/'notice-archive'/(source['id']+'.json')
    saved=[]
    if path.exists():
        # Do not silently overwrite an unreadable archive.
        saved=json.loads(path.read_text(encoding='utf-8'))
    merged={identity(item):dict(item) for item in saved}
    for item in (previous or {}).get('notices',[]):
        key=identity(item)
        if key not in merged:
            merged[key]=dict(item,firstSeenAt=item.get('firstSeenAt') or previous.get('checkedAt'),lastSeenAt=item.get('lastSeenAt') or previous.get('checkedAt'))
    if result.get('status') not in ('unverified','failed','missing-key','pending'):
        for item in result['notices']:
            key=identity(item);old=merged.get(key,{})
            updated=old | {k:v for k,v in item.items() if v is not None and v!=''}
            for field in ('publishedAt','startsAt','endsAt'):updated.setdefault(field,None)
            updated['firstSeenAt']=old.get('firstSeenAt') or result['checkedAt']
            updated['lastSeenAt']=item.get('lastSeenAt') or result['checkedAt']
            # Observation dates are deliberately separate from the original publication date.
            merged[key]=updated
    archived=list(merged.values())
    provider_states={p['id']:p for p in result.get('apiProviders',[])}
    previous_keys={identity(item) for item in (previous or {}).get('notices',[])}
    def current_undated(item):
        if item.get('publishedAt'):return True
        state=provider_states.get(item.get('providerId'))
        if not state:return True
        # A successful recent query must not revive undated legacy records absent from that query.
        if state.get('status') in ('verified','partial'):
            return item.get('lastSeenAt')==state.get('checkedAt')
        return identity(item) in previous_keys

    for item in archived:
        item['publicationCheckRequired']=not bool(item.get('publishedAt'))
        end=item.get('endsAt');start=item.get('startsAt')
        item['status']='closed' if end and end<today else 'upcoming' if end and start and start>today else 'open' if end else 'unknown'
    path.parent.mkdir(parents=True,exist_ok=True)
    temporary=path.with_suffix('.tmp')
    temporary.write_text(json.dumps(archived,ensure_ascii=False,indent=2),encoding='utf-8');temporary.replace(path)
    result['notices']=[item for item in archived if item['status']!='closed' and current_undated(item) and within_notice_window(item,today) and not (exclude_pattern and exclude_pattern.search(item['title']))]
    result['archivedCount']=len(archived)
    return result

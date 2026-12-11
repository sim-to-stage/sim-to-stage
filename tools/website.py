#!/usr/bin/env python3
"""Dependency-free checks/builds for the approved static website; no publishing API."""
from pathlib import Path, PurePosixPath
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import argparse, hashlib, html, http.server, json, os, re, subprocess, sys

ROOT = Path(__file__).resolve().parents[1]
def digest(data): return hashlib.sha256(data).hexdigest()
def read_json(path): return json.loads(path.read_text(encoding='utf-8'))
def local_file(name):
    p = PurePosixPath(name)
    if p.is_absolute() or '..' in p.parts or '\\' in name or any(x.startswith('.') for x in p.parts):
        raise ValueError('Unsafe public path: ' + name)
    target = (ROOT / name).resolve()
    if not target.is_relative_to(ROOT): raise ValueError('Path escapes website')
    return target

class Document(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.ids, self.refs, self.meta = [], [], {}
        self.feed(source)
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'meta' and a.get('name'): self.meta[a['name']] = a.get('content','')
        if 'id' in a: self.ids.append(a['id'])
        for key in ['href', 'src', 'poster']:
            if a.get(key): self.refs.append(a[key])
        if a.get('srcset'):
            self.refs.extend(x.strip().split()[0] for x in a['srcset'].split(',') if x.strip())

BODY = re.compile(r'(<main\b[^>]*\bid="paper-content"[^>]*>)(.*?)(</main>)', re.S)
def verify_registry(registry):
    assert registry['schema_version'] == 1
    for paper in registry['publications']:
        assert paper['status'] == 'published' and paper['founder_approved'] is True
        assert paper['doi'].startswith('10.') and paper['author'] and paper['published']
        for file in paper['files']:
            p = local_file(file['source'])
            assert p.is_file() and digest(p.read_bytes()) == file['sha256'], file['source']
        for edition in paper['reading_editions']:
            page = local_file(edition['page']).read_text('utf-8')
            body = local_file(edition['body_source']).read_text('utf-8')
            match = BODY.search(page)
            assert match and match.group(2) == body, 'Reading body out of sync: ' + edition['page']
            if edition.get('authoritative'):
                metadata=Document(page).meta
                for key,value in {'citation_title':paper['title'],'citation_author':paper['bibliographic_author'],'citation_publication_date':paper['published'],'citation_doi':paper['doi'],'citation_pdf_url':'https://simtostage.com'+paper['pdf']}.items():
                    assert metadata.get(key)==value, 'Citation metadata mismatch: '+key
        source = local_file(paper['citation_file']).read_text('utf-8')
        assert paper['doi'] in source and paper['author_family'] in source
    for research in registry['research_overviews']:
        assert research['status'] == 'research-in-progress' and research['founder_approved'] is True
        assert research.get('pdf') is None and research.get('doi') is None

def inputs():
    config = read_json(ROOT/'config/release.json')
    manifest = read_json(ROOT/'config/public-files.json')
    registry = read_json(ROOT/'content/publications.json')
    assert config['founder_approved'] is True and config['version'] and config['tag']
    verify_registry(registry)
    result = {}
    for name, expected in manifest.items():
        p = local_file(name)
        assert p.is_file(), 'Missing public file: ' + name
        data = p.read_bytes()
        assert digest(data) == expected, 'Unapproved public change: ' + name
        assert len(data) < 25 * 1024 * 1024, 'Pages file limit: ' + name
        result[name] = data
    for paper in registry['publications']:
        for file in paper['files']:
            if file.get('archive_public_path'):
                name = file['archive_public_path'];local_file(name)
                assert name not in result
                result[name] = local_file(file['source']).read_bytes()
    return config, registry, result

def check_links(files):
    documents = {n: Document(b.decode('utf-8')) for n,b in files.items() if n.endswith('.html')}
    errors, refs = [], 0
    for name, doc in documents.items():
        if len(doc.ids) != len(set(doc.ids)): errors.append(name + ': duplicate IDs')
        for ref in doc.refs:
            u = urlsplit(ref)
            if u.scheme in ['data','mailto','tel','javascript'] or (u.netloc and u.netloc != 'simtostage.com'): continue
            if not u.path: target = name
            elif u.path.startswith('/'): target = unquote(u.path).lstrip('/')
            else: target = str(PurePosixPath(name).parent / unquote(u.path))
            target = os.path.normpath(target).replace('\\','/')
            if not target or target == '.': target = 'index.html'
            if target.endswith('/'): target += 'index.html'
            if target not in files:
                # Pages serves .html at the extensionless canonical URL.
                options = [target.rstrip('/')+'/index.html',target+'.html']
                target = next((n for n in options if n in files),target)
            if target not in files: errors.append(name + ': missing ' + ref);continue
            if u.fragment and target in documents and unquote(u.fragment) not in documents[target].ids:
                errors.append(name + ': missing anchor ' + ref)
            refs += 1
    for name,data in files.items():
        if name.endswith('.css'):
            for ref in re.findall(r'url\([\'"]?([^\)\'\"]+)',data.decode('utf-8')):
                if urlsplit(ref).scheme == 'data': continue
                target = ref.lstrip('/') if ref.startswith('/') else str(PurePosixPath(name).parent/ref)
                target = urlsplit(target).path
                if target not in files: errors.append(name + ': missing CSS asset ' + ref)
                refs += 1
    assert not errors, '\n'.join(errors)
    return refs

def publication_index(registry):
    return {'publications': [{k:p.get(k) for k in ['id','title','author','version','published','doi','arxiv','zenodo','status','reader','pdf','historical_reader','archive_pdf']} for p in registry['publications']],
            'research_overviews': [{k:r.get(k) for k in ['id','status','page','doi','pdf']} for r in registry['research_overviews']]}

def build(out, mode):
    config, registry, files = inputs()
    if mode == 'auto': mode = 'production' if os.environ.get('CF_PAGES_BRANCH') == config['production_branch'] else 'preview'
    for name,data in list(files.items()):
        if name.endswith('.html') and mode == 'production':
            text = data.decode('utf-8')
            text = re.sub(r'<meta\b(?=[^>]*\bname=[\'"]robots[\'"])[^>]*>', '', text, flags=re.I)
            files[name] = text.encode('utf-8')
    if mode == 'production':
        files['robots.txt'] = b'User-agent: *\nAllow: /\n\nSitemap: https://simtostage.com/sitemap.xml\n'
    refs = check_links(files)
    for name,data in files.items():
        if PurePosixPath(name).suffix in ['.html','.css','.js','.json','.txt','.xml','.webmanifest']:
            text = data.decode('utf-8')
            assert not re.search(r'(?:file:///|[A-Za-z]:[\\/](?:Users|StageR|Sim2Stage)|127\.0\.0\.1|localhost|-----BEGIN .*PRIVATE KEY-----|github_pat_|ghp_[A-Za-z0-9]{30})',text), 'Local path/secret marker: '+name
    try: commit = subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
    except (subprocess.SubprocessError,FileNotFoundError): commit = 'unavailable'
    commit = os.environ.get('CF_PAGES_COMMIT_SHA',commit)
    manifest_hash = digest(json.dumps({n:digest(d) for n,d in sorted(files.items())},sort_keys=True,separators=(',',':')).encode())
    stamp = {'version':config['version'],'tag':config['tag'],'commit':commit,'mode':mode,'approved_source_manifest_sha256':digest((ROOT/'config/public-files.json').read_bytes()),'web_manifest_sha256':manifest_hash}
    files['publications.json'] = (json.dumps(publication_index(registry),ensure_ascii=False,indent=2)+'\n').encode()
    files['website-version.json'] = (json.dumps(stamp,indent=2)+'\n').encode()
    out = out.resolve()
    assert out != ROOT and out not in ROOT.parents
    out.mkdir(parents=True,exist_ok=True)
    # No recursive cleanup: fail rather than remove unexpected valuable files.
    unexpected = [p for p in out.rglob('*') if p.is_file() and p.relative_to(out).as_posix() not in files]
    assert not unexpected, 'Unexpected existing output files; choose a fresh output directory'
    for name,data in files.items():
        path = out/name;path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(data)
    print(json.dumps({'mode':mode,'version':config['version'],'files':len(files),'references_checked':refs,'output':str(out),'version_stamp':stamp},indent=2))
    return files

def sync_research(write):
    registry = read_json(ROOT/'content/publications.json')
    changes = []
    for paper in registry['publications']:
        assert paper['founder_approved'] and paper['status']=='published'
        for edition in paper['reading_editions']:
            f = local_file(edition['page']);source=f.read_text('utf-8');body=local_file(edition['body_source']).read_text('utf-8');match=BODY.search(source)
            assert match, edition['page']
            updated=source[:match.start(2)]+body+source[match.end(2):]
            if updated!=source:
                changes.append(edition['page'])
                if write:f.write_text(updated,encoding='utf-8',newline='\n')
    print(json.dumps({'pending_reading_editions':changes,'written':write}))
    if changes and not write:raise SystemExit('Use --write only after Founder authorizes these public text changes')

def main():
    ap=argparse.ArgumentParser();sp=ap.add_subparsers(dest='command',required=True)
    sp.add_parser('check')
    b=sp.add_parser('build');b.add_argument('--out',default='dist');b.add_argument('--mode',choices=['auto','preview','production'],default='auto')
    s=sp.add_parser('sync-research');s.add_argument('--write',action='store_true')
    v=sp.add_parser('serve');v.add_argument('--directory',default='dist');v.add_argument('--port',type=int,default=8794)
    args=ap.parse_args()
    if args.command=='check':
        _,_,files=inputs();print(json.dumps({'approved_files':len(files),'references_checked':check_links(files),'status':'pass'}))
    elif args.command=='build': build(Path(args.out) if Path(args.out).is_absolute() else ROOT/args.out,args.mode)
    elif args.command=='sync-research':sync_research(args.write)
    else:
        from functools import partial
        directory=(ROOT/args.directory).resolve();assert directory.is_dir()
        server=http.server.ThreadingHTTPServer(('127.0.0.1',args.port),partial(http.server.SimpleHTTPRequestHandler,directory=str(directory)))
        print('http://127.0.0.1:'+str(args.port));server.serve_forever()
if __name__=='__main__':main()

"""Met le site en ligne sur Cloudflare Pages.
Usage : CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... python3 deployer.py
Les fichiers de public/ sont intégrés dans un Worker (aucun envoi d'assets séparé)."""
import base64, hashlib, json, os, pathlib, subprocess, tempfile
ICI = pathlib.Path(__file__).parent
PUB = ICI / "public"
TYPES = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
         ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json"}
entetes = dict(l.strip().split(": ", 1) for l in (PUB / "_headers").read_text().splitlines() if ": " in l)
fichiers = {}
for f in sorted(PUB.rglob("*")):
    if f.is_file() and f.name != "_headers":
        b = f.read_bytes()
        fichiers["/" + f.relative_to(PUB).as_posix()] = [TYPES[f.suffix], hashlib.sha256(b).hexdigest()[:16], base64.b64encode(b).decode()]
worker = "const H=" + json.dumps(entetes) + ";const F=" + json.dumps(fichiers) + """;
export default{async fetch(q){
if(q.method!='GET'&&q.method!='HEAD')return new Response('Méthode refusée',{status:405,headers:{...H,allow:'GET, HEAD'}});
const p=new URL(q.url).pathname,k=p=='/'?'/index.html':p;
if(!Object.hasOwn(F,k))return new Response('Page introuvable',{status:404,headers:{...H,'content-type':'text/plain; charset=utf-8'}});
const[t,e,b]=F[k],h={...H,'content-type':t,etag:'"'+e+'"','cache-control':k.startsWith('/fonts/')?'public, max-age=2592000':'no-cache'};
if((q.headers.get('if-none-match')||'').includes(e))return new Response(null,{status:304,headers:h});
return new Response(q.method=='HEAD'?null:Uint8Array.from(atob(b),c=>c.charCodeAt(0)),{headers:h})}}
"""
with tempfile.TemporaryDirectory() as d:
    w = pathlib.Path(d) / "_worker.js"
    w.write_text(worker)
    url = f"https://api.cloudflare.com/client/v4/accounts/{os.environ['CLOUDFLARE_ACCOUNT_ID']}/pages/projects/racine-cyber/deployments"
    r = subprocess.run(["curl", "-sS", "-X", "POST", url, "-K", "-", "--form-string", "manifest={}", "--form-string", "branch=main",
                        "-F", f"_worker.js=@{w};type=application/javascript+module"],
                       input=f'header = "Authorization: Bearer {os.environ["CLOUDFLARE_API_TOKEN"]}"', capture_output=True, text=True)
rep = json.loads(r.stdout)
print("ok" if rep["success"] else "échec", rep["errors"], (rep.get("result") or {}).get("url"))

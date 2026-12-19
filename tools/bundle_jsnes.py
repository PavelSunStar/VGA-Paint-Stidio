"""Bundle the NES core (no browser wrapper) of JSNES v2.0.0 into a worker-local function.
Usage: python tools/bundle_jsnes.py /path/to/jsnes /path/to/output.js
Rewrites ES module import/export syntax and adds an optional pre-mix APU observer.
JSNES Copyright 2020 Ben Firshman, Apache-2.0.
"""
import json,re,sys,posixpath
from pathlib import Path
src=Path(sys.argv[1]);out=Path(sys.argv[2])
modules={}
def load(path):
    if path in modules:return
    s=(src/path).read_text()
    if path=="src/papu/index.js":
        anchor="    // Stereo sound.\n\n    // Left channel:"
        assert s.count(anchor)==1
        s=s.replace(anchor,"    // VGA Studio: optional observer; does not alter the APU state or original PCM.\n    this.nes.opts.onAPUChannels?.(this.smpSquare1,this.smpSquare2,this.smpTriangle,smpNoise,this.smpDmc);\n\n"+anchor)
    modules[path]=None
    def imp(m):
        name,dep=m.groups();target=posixpath.normpath(posixpath.join(posixpath.dirname(path),dep))
        load(target)
        key=json.dumps(target)
        return 'const '+name+' = require('+key+')'+(';' if name.startswith('{') else '.default;')
    s=re.sub(r'^import\s+(.+?)\s+from\s+"([^"]+)";',imp,s,flags=re.M)
    named=re.findall(r'^export function (\w+)\(',s,re.M)
    s=re.sub(r'^export function ', 'function ',s,flags=re.M)
    s=re.sub(r'^export default ', 'exports.default = ',s,flags=re.M)
    if re.search(r'^\s*(import|export)\s',s,re.M):raise ValueError(path+' unsupported module syntax')
    modules[path]=s+'\n'+''.join(f'exports.{n} = {n};\n' for n in named)
load('src/nes.js')
license=(src/'LICENSE').read_text()
assert '*/' not in license
bundle='/* JSNES v2.0.0 - Copyright 2020 Ben Firshman. Apache-2.0.\nSource: https://github.com/bfirsh/jsnes/tree/v2.0.0\nBundled by VGA Studio: import/export syntax transformed into isolated module functions; optional pre-mix APU sample tap added.\n'+license+'\n*/\nfunction vgaNESLibrary(){\n"use strict";\nconst modules = {\n'
bundle+=',\n'.join(json.dumps(k)+':function(require,exports){\n'+v+'\n}' for k,v in modules.items())
bundle+='\n};\nconst cache=Object.create(null);\nfunction require(id){if(cache[id])return cache[id];if(!Object.hasOwn(modules,id))throw Error("JSNES module missing: "+id);const exports=cache[id]={};modules[id](require,exports);return exports;}\nreturn {NES:require("src/nes.js").default,Controller:require("src/controller.js").default,CPU:require("src/cpu.js").default,PAPU:require("src/papu/index.js").default};\n}\n'
out.write_text(bundle)
print(len(modules),'modules,',len(bundle),'characters')

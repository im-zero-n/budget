"""Build a local-only rehearsal against the same UI and ledger writer as index.html."""
from pathlib import Path
import shutil,sys
dest=Path(sys.argv[1])
dest.mkdir(exist_ok=True,parents=True)
for name in ('index.html','mock.js','plan.html','sample.json'):
    shutil.copyfile(Path('tests/preview')/name,dest/name)
shutil.copytree('fonts',dest/'fonts',dirs_exist_ok=True)
import subprocess
with (dest/'app.html').open('wb') as output:
    subprocess.run(['node','--input-type=module','-e',"import {frame} from './server/frame.mjs';process.stdout.write(frame)"],stdout=output,check=True)

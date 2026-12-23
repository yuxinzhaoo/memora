"""Create a local SQL import for an explicitly chosen Supabase user."""
import argparse
from pathlib import Path
import sqlite3
import uuid
from contextlib import closing

def literal(s):
    return "'" + str(s).replace("'", "''") + "'"

def export(source, owner, output):
    with closing(sqlite3.connect(source.resolve().as_uri() + '?mode=ro', uri=True)) as db:
        rows = db.execute("select id,title,content,category,updated from memories").fetchall()
    with output.open('x', encoding='utf-8') as f:
        output.chmod(0o600)
        print("begin; set local standard_conforming_strings=on;", file=f)
        for old_id,title,content,category,_ in rows:
            uid = uuid.uuid5(owner, f'remember-v1:{old_id}')
            vals = ','.join(map(literal,(uid,owner,title,content,category)))
            print(f'insert into public.memories(id,user_id,title,content,category) values({vals}) on conflict(id) do nothing;', file=f)
        print('commit;',file=f)
    return len(rows)

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('owner',type=uuid.UUID)
    args=parser.parse_args()
    root=Path(__file__).resolve().parents[1]/'data'
    print(export(root/'memory.db',args.owner,root/'import.sql'),'records written to data/import.sql')

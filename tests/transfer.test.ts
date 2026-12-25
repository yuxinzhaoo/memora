import { test } from "node:test";
import assert from "node:assert/strict";
import { plan } from "../packages/ui/transfer.mjs";

test("transfer copies only portable fields and skips duplicates", () => {
  const entry = {title:"会议", content:"先写结论", category:"偏好"};
  const row = {...entry, id:1, version:4, source:"MCP", updated:1};
  const file = {format:"yimo-v1", memories:[row,row]};
  assert.deepEqual(plan(file,[]),[entry]);
  assert.deepEqual(plan({...file,format:"memora-v1"},[]),[entry]);
  assert.deepEqual(plan(file,[entry]),[]);
  assert.throws(()=>plan({...file, memories:[row,{}]},[]));
});

test("space survives transfer; legacy input cannot assign an assistant", () => {
  const entry = {title:"A", content:"B", category:"C"};
  const work = {...entry,space:"work"};
  const file = {format:"yimo-spaces-v1", memories:[work]};
  assert.deepEqual(plan(file,[{...entry,space:"personal"}]), [work]);
  assert.deepEqual(plan(file,[work]), []);
  assert.deepEqual(plan({...file,format:"yimo-v1"},[]), [entry]);
});

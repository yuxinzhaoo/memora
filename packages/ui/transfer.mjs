function clean(row) {
  const fields = {};
  for (const [key, limit] of Object.entries({title:120, content:12000, category:32})) {
    const value = row?.[key];
    if (typeof value !== 'string' || !value.trim() || [...value.trim()].length > limit || value.includes('\0'))
      throw Error('记忆格式或长度不符合要求');
    fields[key] = value.trim();
  }
  if (row.space === "personal" || row.space === "work") fields.space = row.space;
  return fields;
}

export function plan(file, existing) {
  if (!['yimo-v1','memora-v1','yimo-spaces-v1'].includes(file?.format) || !Array.isArray(file.memories)) throw Error('文件格式错误');
  const seen = new Set(existing.map(row => JSON.stringify(clean(row))));
  return file.memories.map(row => clean(file.format === "yimo-spaces-v1" ? row : {...row,space:null})).filter(row => {
    const key = JSON.stringify(row);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function transfer(file, target, load, insert) {
  try {
    const data = file && JSON.parse(await file.text());
    const rows = await load();
    if (!file) {
      const blob = new Blob([JSON.stringify({format:'yimo-spaces-v1', memories:rows.map(clean)})], {type:'application/json'});
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'yimo-'+Date.now()+'.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      return '已生成 '+rows.length+' 条记忆的明文文件，请妥善保管。';
    }
    const batch = plan(data, rows);
    const summary = '新增 '+batch.length+' 条，跳过重复 '+(data.memories.length-batch.length)+' 条。';
    if (!batch.length) return summary;
    if (!confirm('导入到'+target+'？'+summary+'文件指定的个人或工作记忆将对该空间的助手开放，旧版记录仅自己可见。')) return '已取消';
    await insert(batch);
    return '导入完成。'+summary;
  } catch {
    return '操作未完成。请检查文件格式与连接，重试会跳过已保存的记忆。';
  }
}

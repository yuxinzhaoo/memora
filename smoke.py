import asyncio, tempfile, sys, os
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client
from starlette.testclient import TestClient

async def test():
    import remeber
    client = TestClient(remeber.Starlette(routes=[remeber.Route("/api",remeber.api,methods=["GET","POST","DELETE"])]),base_url="http://127.0.0.1:8765",headers={"X-Remeber":"1"})
    params = StdioServerParameters(command=sys.executable,args=["remeber.py"],env={"MEMORA_DB":os.environ["MEMORA_DB"]})
    async with stdio_client(params) as pipes, ClientSession(*pipes) as session:
        await session.initialize()
        result = await session.call_tool("remember",dict(title="中文",content="hello",source="test"))
        assert not result.isError,result
        row, = client.get("/api").json()
        data = dict(title=row["title"],content="你好",category="偏好",id=row["id"],version=row["version"])
        assert client.post("/api",json=data).is_success
        assert client.post("/api",json=data).status_code==400
        found = await session.call_tool("recall",{"query":"你好"})
        assert "你好" in found.content[0].text
        updated = await session.call_tool("update_memory",dict(data,version=2,content="本机"))
        assert not updated.isError and client.get("/api").json()[0]["content"]=="本机"
        await session.call_tool("forget",dict(id=row["id"],version=3))
        assert not client.get("/api").json()

with tempfile.TemporaryDirectory() as tmp:
    os.environ["MEMORA_DB"]=tmp+"/test.db"
    asyncio.run(test())

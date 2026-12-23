"use client";

import { useState, useRef, type ReactNode } from "react";
import { site } from "../lib/config";
import "./landing.css";

const examples = [
  [
    "写作偏好",
    "我喜欢先读结论，再看具体步骤。",
    "写作时怎么组织内容？",
    "先给结论，再分步说明。",
  ],
  [
    "项目背景",
    "我的项目叫「岛屿」，是一款旅行日记应用。",
    "帮我给项目写一句介绍。",
    "岛屿，把每一次旅行写成日记。",
  ],
  [
    "工作习惯",
    "会议纪要要列出负责人和截止日期。",
    "会议纪要里要包含什么？",
    "每项任务都标上负责人和截止日期。",
  ],
];

export default function Landing({ children, signedIn = false }: { children?: ReactNode; signedIn?: boolean }) {
  const login = useRef<HTMLDialogElement>(null);
  const [active, select] = useState(0);
  const [copied, setCopied] = useState(false);
  const [, fact, question, answer] = examples[active];
  const open = () => signedIn ? location.assign("/") : login.current?.showModal();
  const endpoint = site + "/mcp";
  return (
    <div className="landing">
      <nav>
        <b>✳ Memora</b>
        <a href="#connect">连接助手</a>
        <a href="https://github.com/yuxinzhaoo/memora">GitHub ↗</a>
        <button onClick={open}>{signedIn ? "记忆库" : "登录"}</button>
      </nav>
      <main>
        <div className="intro">
          <div className="pitch">
            <h1>
              换个 AI 助手，
              <br />
              <em>也记得你。</em>
            </h1>
            <p>
              把偏好、项目背景和工作习惯保存在自己的记忆库。让 Codex、Muse
              和其他支持 MCP 的助手接着聊。
            </p>
            <button className="on" onClick={open}>
              {signedIn ? "进入我的记忆库" : "创建我的记忆库"}　→
            </button>
            <a href="#connect">查看接入方式</a>
          </div>
          <div className="scene">
            <div className="example">
              <strong>✳　记忆示例</strong>
              <div className="choices">
                {examples.map(([label], i) => (
                  <button
                    key={label}
                    aria-pressed={i === active}
                    onClick={() => select(i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div aria-live="polite">
                <small>Codex · 保存到 Memora</small>
                <p>{fact}</p>
                <hr />
                <small>Muse · 读取记忆</small>
                <p>{question}</p>
                <div className="reply">{answer}</div>
              </div>
            </div>
          </div>
        </div>
        <div id="connect">
          <div>
            <h2>连接你的助手</h2>
            <p>
              在助手中添加 Streamable HTTP 服务，粘贴地址，再用同一个 Memora
              账号授权。
            </p>
          </div>
          <div className="endpoint">
            <code>{endpoint}</code>
            <button
              onClick={async (e) => {
                const field = e.currentTarget.previousElementSibling;
                try {
                  await navigator.clipboard.writeText(endpoint);
                  setCopied(true);
                } catch {
                  if (field) window.getSelection()?.selectAllChildren(field);
                }
              }}
            >
              {copied ? "已复制" : "复制地址"}
            </button>
          </div>
        </div>
        <div className="notes">
          <div>
            <h3>自己管理记忆</h3>
            按分类和关键词查找内容。打开记忆卡片，随时修正或删除过时的信息。
          </div>
          <div>
            <h3>决定何时记忆</h3>
            手动要求助手记住一件事，或将自动调用指令加入助手的系统提示词。
          </div>
          <div>
            <h3>管理访问权限</h3>
            获授权的助手可以读写和删除全部记忆。你可以在设置中查看或撤销授权。
          </div>
        </div>
      </main>
      <dialog ref={login} aria-label="登录 Memora">
        <button
          className="close"
          aria-label="关闭"
          onClick={() => login.current?.close()}
        >
          ×
        </button>
        {children}
      </dialog>
    </div>
  );
}

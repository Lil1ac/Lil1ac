<img align="right" width="25%" src="https://raw.githubusercontent.com/Lil1ac/lilac-lab/main/public/art/hero.webp" alt="Lilac 的像素工作台，桌边趴着一只猫">

### 你好，我是 Lilac

我写 Java 后端，也在做 [Kazami](https://github.com/Lil1ac/kazami-harness)，一个能在本地改代码、跑测试的编程助手。

我会逐轮回放 Agent 的操作，看看它什么时候修好了问题，又在哪里走了弯路。

[Lilac Lab](https://lilac-lab.vercel.app/) · [项目](https://lilac-lab.vercel.app/projects) · [技术笔记](https://lilac-lab.vercel.app/blog)

### 测试过了，Agent 为何没交付？

我用 36 道维护题做了两轮对照。开启项目记忆后，通过独立测试的补丁从 **51/72** 增至 **63/72**，两组完整交付都只有 **19/72**。回放发现，有些补丁第 11 轮就能通过测试，Agent 却用最后一轮继续查代码，没给出最终答复。[查看实验记录](https://lilac-lab.vercel.app/blog/kazami-project-memory)

- [Agent Memory 追踪丢失的证据](https://lilac-lab.vercel.app/projects/agent-memory)
- [PostgreSQL 深分页中的 JSONB 预览](https://lilac-lab.vercel.app/blog/postgresql-deep-pagination)
- [从复习卡上的一句引文定位视频时间戳](https://lilac-lab.vercel.app/blog/video-card-timestamps)

1. Tiêu đề (Heading)

# Heading 1

## Heading 2

### Heading 3

#### Heading 4

##### Heading 5

###### Heading 6

2. Đoạn văn

Đây là đoạn văn thứ nhất.

Đây là đoạn văn thứ hai.

3. Xuống dòng

Hello
World

Hello

World

4. In đậm

**GhostChat**

5. In nghiêng

_GhostChat_

6. Đậm + nghiêng

**_GhostChat_**

7. Gạch ngang

~~Deleted~~

8. Blockquote

> Đây là ghi chú

Nhiều cấp

> Level 1
>
> > Level 2
> >
> > > Level 3

9. Danh sách

Không thứ tự

- Login
- Register
- Chat

Có thứ tự

1. Login
2. Register
3. Chat

Lồng nhau

- User
  - Profile
  - Chat

10. Checklist

- [ ] Login
- [ ] Register
- [x] Database

11. Đường kẻ ngang

---

12. Inline Code

`npm install`

13. Code Block

```ts
const user = "Ghost";
```

14. Chỉ định ngôn ngữ

```typescript
interface User {
  id: string;
  username: string;
}

const user: User = {
  id: "1",
  username: "ghost",
};
```

```javascript
const sum = (a, b) => a + b;

console.log(sum(1, 2));
```

```json
{
  "username": "ghost",
  "password": "12345678"
}
```

```sql
SELECT *
FROM Users
WHERE username = 'ghost';
```

```bash
npm install

npm run dev

git status
```

```tsx
export function Button() {
  return <button>Login</button>;
}
```

```css
.button {
  color: white;
  background: blue;
}
```

```html
<button>Login</button>
```

```yaml
name: GhostChat

version: "1.0"

author: Truong
```

```mermaid
flowchart LR

A --> B
```

15. Link

[GitHub](https://github.com)

16. Ảnh

![Logo](https://www.robins.vn/wp-content/uploads/2026/01/hinh-anh-con-meo-cute-1.jpg.jpg)

17. Bảng

| Name     | Type    | Description |
| -------- | ------- | ----------- |
| id       | UUID    | Primary Key |
| username | VARCHAR | Username    |

18. Căn lề bảng

| Left | Center | Right |
| :--- | :----: | ----: |
| A    |   B    |     C |

19. Emoji

✅

❌

⚠️

🚀

📌

📁

🔒

💡

🎯

20. Escape ký tự

\*

\#

\`

21. HTML trong Markdown

<br>

<hr>

<div>

<span>

<img>

<details>

<summary>

Ví dụ

<details>

<summary>Click để xem</summary>

Nội dung

</details>

23. Collapsible (Có thể thu gọn)

<details>

<summary>Authentication API</summary>

Nội dung

</details>

23. Table of Contents (Mục lục)

# Contents

- [Introduction](#introduction)
- [Installation](#installation)
- [Usage](#usage)

24. Anchor (Neo)

## Installation

Link

[Installation](#installation)

25. Mermaid

```mermaid
flowchart LR

A --> B
```

26. Footnote (Chú thích cuối trang)

GhostChat[^1]

[^1]: Anonymous Chat Application

27. Keyboard

<kbd>Ctrl</kbd> + <dbd>C</kbd>

28. Highlight (HTML) (Điểm nổi bật)

<mark>Important</mark>

29. Badge (Huy hiệu)

![License](https://img.shields.io/badge/license-MIT-blue)

30. Task List

## Sprint 1

- [x] Register
- [x] Login
- [ ] Chat
- [ ] Group

31. Cảnh báo (GitHub Alerts)

> [!NOTE]
> Đây là ghi chú

> [!TIP]
> Mẹo sử dụng

> [!IMPORTANT]
> Quan trọng

> [!WARNING]
> Cảnh báo

> [!CAUTION]
> Hành động có thể gây lỗi

32. Cây thư mục

```text
src/
├── api/
├── components/
├── hooks/
└── pages/
```

33. JSON

```json
{
  "username": "ghost"
}
```

34. SQL

```sql
SELECT * FROM Users;
```

35. Terminal

```bash
npm install

npm run dev
```

36. Diff (Khác biệt)

```dif
+ Added Login API

- Removed Old API
```

37. YAML

```yaml
name: GhostChat
version: 1.0
```

38. APi

```http
POST /api/auth/login
```

39. Sequence

```mermaid
sequenceDiagram

A->>B: Login
```

40. ERD

```mermaid
erDiagram

Users ||--o{ Messages : Temp
```

41. Flowchart

```mermaid
flowchart TD

A --> B
```

42. State

```mermaid
stateDiagram-v2

[*] --> Login
```

43. Class

```mermaid
classDiagram

class User
```

44. Gantt

```mermaid
gantt
```

45. Git Graph

```mermaid
gitGraph
```

46. Mind Map

```mermaid
mindmap
Root((Chủ đề chính))
```

47. Pie Chart

```mermaid
pie
```

48. Requirement Diagram

```mermaid
requirementDiagram
```

49. C4 (mô phỏng)

50. Bộ template nên dùng cho GhostChat

# Tên tài liệu

## Purpose

Mục đích của tài liệu

## Overview

Tổng quan.

## Diagram / Content

(Sơ đồ Mermaid hoặc nội dung chính)

## Business Rules

Các quy tắc nghiệp vụ.

## Notes

Các lưu ý.

## Related Documents

- requirements.md
- erd.md
- auth.md
- login.md

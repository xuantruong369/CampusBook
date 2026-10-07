```mermaid
flowchart TD
    User[Guest / Lecturer chưa có tài khoản]
        --> Page[RequestAccountPage]

    Page --> Form[RequestAccountForm]

    Form --> UI[UI Components]

    Form --> Schema[requestAccountSchema]

    Form --> Service[authService.requestAccount]

    Service --> Axios[Axios API Client]

    Axios --> API["POST /api/v1/auth/request-account"]

    API --> Backend[CampusBook Backend]

    Schema -.-> Form
    Types -.-> Form
    Types -.-> Service
```

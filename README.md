# 🗓️ Online Calendar App (CalenderApp)

[![SDLC Simulation](https://img.shields.io/badge/SDLC-Full%20Lifecycle-blueviolet?style=for-the-badge)](https://en.wikipedia.org/wiki/Software_development_process)
[![Node.js Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20TypeScript-blue?style=for-the-badge)](https://nodejs.org/)
[![MongoDB Mongoose](https://img.shields.io/badge/Database-MongoDB%20%7C%20Mongoose-green?style=for-the-badge)](https://mongoosejs.com/)
[![Frontend Vanilla JS](https://img.shields.io/badge/Frontend-HTML%20%7C%20CSS%20%7C%20JS-orange?style=for-the-badge)](https://developer.mozilla.org/en-US/)

Welcome to **CalenderApp**, a web-based Online Calendar system developed as a collaborative workshop simulating a real-world enterprise software development environment at the **Information Technology Institute (ITI)**. 

During this workshop, our team simulated a professional engineering team, experiencing all phases of the **Software Development Life Cycle (SDLC)**, including requirements elicitation, analysis, planning, system design, implementation, testing, and configuration management.

---

## 📂 Deliverables & Documents (Cloud Copy)

> [!TIP]
> For convenient access, review, and high-visibility previews of all binary documentation files (Word docs, Excel sheets, and design models), visit our Google Drive:
> 🔗 **[Google Drive - Workshop Artifacts](https://drive.google.com/drive/folders/1N2PY_EpoLy8fb7hDNxQCU8Y8_WRpURgS?usp=sharing)**

---

## 🔄 The SDLC Journey & Repository Structure

We strictly followed the software engineering life cycle, documenting and analyzing every phase. Here is how our repository is structured around these phases:

```
ITI-Workshop/
├── 📁 design/                 # Database, System Workflows, & UX Design Files
├── 📁 docs/                   # Planning, Management, & Requirements Documentation
│   ├── 📁 planning/           # PMP, CMP, Risks, & Tasks Sheets
│   └── 📁 requirements/       # BRS, CRS, SIQs, & SRS Documentation
├── 📁 src/                    # Source Code (Monorepo structure)
│   ├── 📁 backend/            # Express, TypeScript, Mongoose API backend
│   └── 📁 frontend/           # Vanilla HTML5, CSS3, & JS client files
└── 📁 testing/                # Test Suites, RTM, & QA Bug Logs
```

### 📋 Phase 1: Requirements Elicitation & Analysis
*We started by analyzing raw business demands and converting them into strict, technical system specifications.*
* **BRS & CRS Review**: Evaluated business requirements ([CalenderApp_BRS.docx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/docs/requirements/CalenderApp_BRS.docx)) and customer expectations ([CalenderApp_CRS.docx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/docs/requirements/CalenderApp_CRS.docx)) to align goals.
* **Study & Inquiry Questions (SIQs)**: Conducted interactive SIQ sessions ([CalenderApp_SIQs.xlsx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/docs/requirements/CalenderApp_SIQs.xlsx)) to clarify requirements, resolve gaps, and define edge cases.
* **Software Requirements Specification (SRS)**: Generated a comprehensive SRS document ([CalenderApp_SRS.docx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/docs/requirements/CalenderApp_SRS.docx)) detailing functional/non-functional requirements, user roles, constraints, and system actors.

### 📅 Phase 2: Project Planning & Configuration Management
*Planning and risk mitigation strategies to ensure predictable development velocity.*
* **PMP & CMP**: Defined the management framework ([CalenderApp_PMP.docx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/docs/planning/CalenderApp_PMP.docx)) and configuration management controls ([CalenderApp_CMP.docx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/docs/planning/CalenderApp_CMP.docx)) for version control, branching models, and releases.
* **Risk & Task Sheets**: Listed project risk registers ([CalenderApp_Risks.xlsx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/docs/planning/CalenderApp_Risks.xlsx)) and tracked tasks and scheduling ([CalenderApp_TaskSheet.xlsx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/docs/planning/CalenderApp_TaskSheet.xlsx)).
* **Deployment Guidelines**: Documented setup and infrastructure deployment steps ([CalenderApp_Deployment Guide.docx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/docs/planning/CalenderApp_Deployment%20Guide.docx)).

### 🎨 Phase 3: System Design & Prototyping
*Transforming requirements into logical system architectures and visual wireframes.*
* **ERD & Class Diagrams**: Modeled relational schemas and backend database entities ([CalenderApp_ERD_Class_Diagrams.png](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/design/CalenderApp_ERD_Class_Diagrams.png) / [Visual Paradigm File](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/design/CalenderApp_ERD_Class_Diagrams.vpd)).
* **System Workflows**: Drafted step-by-step logic pathways for user activities ([CalenderApp_FlowCharts.drawio](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/design/CalenderApp_FlowCharts.drawio)).
* **Figma UI/UX Mockups**: Created high-fidelity user interface interactive layouts ([CalenderApp_UI_Figma_Design.fig](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/design/CalenderApp_UI_Figma_Design.fig)).

### 💻 Phase 4: Implementation (Development)
*Developing a modular, robust backend and clean, responsive frontend.*
* **Backend (`src/backend`)**: Built with **Node.js, Express, TypeScript, Mongoose/MongoDB, and Zod validation**. It handles:
  * JWT Auth & Role-Based Authorization (Admin vs Standard User).
  * Meeting/Event Creation (Admins can invite standard users based on availability check).
  * Real-time User Availability queries.
  * Interactive Comment Threads.
  * OpenAPI Swagger Docs hosted locally at `/docs` (configured in [openapi.ts](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/src/backend/src/openapi.ts)).
* **Frontend (`src/frontend`)**: Responsive client interface built using **Semantic HTML5, Vanilla CSS3, and Vanilla JavaScript**. Includes separate Admin dashboards ([Admin_dashboard.html](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/src/frontend/Admin_dashboard.html)) and Standard User dashboards ([standardUser_dashboard.html](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/src/frontend/standardUser_dashboard.html)).

### 🧪 Phase 5: Software Quality Assurance (QA) & Verification
*Strict testing procedures and regression checks to ensure software stability.*
* **Requirements Traceability Matrix (RTM)**: Set up the RTM ([CalenderAPP_RTM.xlsx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/docs/requirements/CalenderAPP_RTM.xlsx)) linking every test case back to its corresponding system requirement to verify 100% coverage.
* **Test Cases & Test Runs**: Drafted test designs covering functional verification, authentication limits, permissions, and edge cases ([CalenderAPP_TestCases&TestRuns&BugReports.xlsx](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/testing/CalenderAPP_TestCases&TestRuns&BugReports.xlsx)).
* **Bug Reports & Regression Testing**: Logged and tracked software defects, managed fix lifecycles, and executed regression tests to verify that modifications didn't introduce new bugs.

---

## 🛠️ Tech Stack & Architecture

### Backend Stack
* **Runtime & Language:** Node.js (v20+) & TypeScript
* **Framework:** Express.js
* **Database:** MongoDB via Mongoose ORM
* **Security & Validation:** JWT (jsonwebtoken), bcryptjs, and Zod
* **API Documentation:** Swagger UI Express (OpenAPI 3.0.3 spec)

### Frontend Stack
* **Structure:** HTML5 (semantic layout)
* **Styling:** CSS3 (modern responsive variables, CSS grid/flexbox)
* **Logic:** Vanilla ES6 JavaScript (Fetch API async/await patterns)

---

## 🚀 Installation & Local Setup

### Prerequisites
* [Node.js](https://nodejs.org/) installed locally (LTS recommended)
* [MongoDB](https://www.mongodb.com/try/download/community) running locally or a MongoDB Atlas URI string

### 1. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd src/backend
   ```
2. Install the package dependencies:
   ```bash
   npm install
   ```
3. Configure your environment variables. Copy `.env.example` to a new `.env` file:
   ```bash
   cp .env.example .env
   ```
   *Edit the `.env` file to set your `PORT`, `MONGODB_URI`, and `JWT_SECRET` key.*
4. Start the backend developer server (runs using `ts-node-dev` with hot reload):
   ```bash
   npm run dev
   ```
5. You can view the API Swagger documentation by opening your browser and visiting:
   ```
   http://localhost:5000/docs
   ```
   *(Assuming the backend is running on port 5000)*

### 2. Frontend Setup
1. The frontend consists of static client files. You do not need to compile any code!
2. Simply open [src/frontend/login.html](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/src/frontend/login.html) in your browser, or serve it using a lightweight local web server (such as VS Code's Live Server extension, `npx serve`, or Python's HTTP Server):
   ```bash
   cd src/frontend
   npx serve .
   ```
3. Ensure the base API URL in [config.js](file:///d:/Edu/Omar%20Courses-Referances/WorkShop_ITI/ITI-Workshop/src/frontend/js/config.js) matches your running backend instance (e.g., `http://localhost:5000/api`).

---

## 👥 Meet the Team & Collaborative Reviews

To maintain maximum code quality and design consistency, our team implemented a strict **review process**. Every deliverable—ranging from requirements, planning docs, database diagrams, API designs, to tests and UI templates—was subjected to a structured peer-review. We documented feedback, tracked corrective actions, and continuously optimized the design files, leading to a robust final delivery.
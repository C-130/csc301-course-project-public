# Temporary Team Name

> _Note:_ This document will evolve throughout your project. You commit regularly to this file while working on the project (especially edits/additions/deletions to the _Highlights_ section).
 > **This document will serve as a master plan between your team, your partner and your TA.**

## Product Details

### Q1: What is the product?

We are building a **web-based platform** that enables companies—especially publicly listed firms in Hong Kong—to efficiently generate, update, and publish their annual reports and related documents in both PDF and interactive website formats.

### The Problem

Currently, creating an annual report in Hong Kong is a slow, expensive, and error-prone process. Companies work with “financial printers,” manually editing long, printed drafts over marathon sessions while teams of accountants, lawyers, designers, and translators coordinate last-minute changes. Each report can cost around **HK$300,000** (not including design/translation), and mistakes or late updates are common. As the Hong Kong stock exchange shifts toward digital reporting, there is a clear need for a modern, digital-first solution.

### What does the product do?

- **Centralizes content creation** for annual/interim reports in a single digital workspace, replacing paper-based workflows.
- **Automatically syncs financial numbers and text** throughout the document, ensuring all data is current—even with last-minute changes.
- Instantly produces both a **print-ready PDF** and an **interactive website version** for easy investor navigation.
- Enables **collaboration among multiple roles** (finance, legal, designers, auditors, translators) online, reducing back-and-forth and manual errors.
- Provides investors with an interactive website featuring **dynamic charts** and the ability to explore and visualize key financial data.

### Example Use Cases

- A company secretary uploads updated financials, and all tables and charts in the report are updated instantly—eliminating manual edits.
- A designer previews the interactive site on desktop and mobile, suggesting changes in real time.
- An investor visits the public site, reviewing the annual report and visualizing performance data directly in the browser.

### Q2: Who are your target users?

Below are several personas that we have created that may be users of this product (separate from the user stories):

### Internal Corporate Users

#### 1. **Fiona, Finance Manager**

- **Role:** Mid-career finance professional at a publicly listed company in Hong Kong.
- **Responsibilities:** Prepares and reviews financial statements, ensures all financial figures are accurate, and coordinates with accountants and auditors during report season.
- **Needs:** A secure, efficient way to update numbers across all report sections, minimize manual re-entry, and ensure accuracy under tight deadlines.

#### 2. **Liam, Legal Officer / Company Secretary**

- **Role:** Oversees legal compliance and company documentation.
- **Responsibilities:** Reviews legal disclosures, manages sensitive information, and coordinates document approvals.
- **Needs:** A platform that supports secure collaboration, maintains version history, and prevents premature disclosure of price-sensitive information.

#### 3. **Maggie, Investor Relations Specialist**

- **Role:** Bridges communication between the company and its shareholders/investors.
- **Responsibilities:** Prepares investor-facing content, ensures messaging clarity, and responds to investor queries about annual reports.
- **Needs:** Tools to quickly generate interactive, easy-to-navigate web reports that make data accessible to stakeholders.

---

### External Collaborators

#### 4. **Eric, External Auditor**

- **Role:** Third-party financial auditor contracted by the company.
- **Responsibilities:** Reviews and verifies financial statements for accuracy and compliance.
- **Needs:** Controlled access to draft reports, ability to comment and suggest corrections, and assurance that all edits are tracked.

#### 5. **Jessica, Designer/Typesetter**

- **Role:** Professional hired to design the layout and style of reports.
- **Responsibilities:** Formats documents for both PDF and web publication, ensures visual clarity, and incorporates last-minute content changes.
- **Needs:** Access to the latest version of content, ability to preview design outputs, and a streamlined workflow to reduce back-and-forth with the company.

#### 6. **Samuel, Professional Translator**

- **Role:** Provides certified translation of corporate reports (e.g., English ↔ Chinese).
- **Responsibilities:** Translates text for multiple audiences, ensures accuracy and cultural appropriateness.
- **Needs:** Ability to access the most recent drafts, track sections requiring translation, and collaborate with other team members securely.

---

### Public User

#### 7. **Investor (Public)**

- **Profile:** Individual or institutional investor researching listed companies in Hong Kong.
- **Needs:** Access to interactive, easy-to-understand annual reports on the company’s website, with tools to explore financial data and performance metrics.

### Q3: Why would your users choose your product? What are they using today to solve their problem/need?

Our product would serve to completely eliminate the vast majority of work and cost for companies to issue annual reports, making it much less of a undertaking. This would make it an obvious choice for businesses of most sizes, but especially small and medium enterprises, who may not have as much capital or manpower to dedicate annually to such an undertaking. As specified before, the current system of financial printers is both costly and labour-intensive, and our product strives to eliminate most of that overhead.

### Q4: What are the user stories that make up the Minimum Viable Product (MVP)?

1. Report Owner – typically a senior member of the Legal/ Company Secretary team  
User Story:
**"As the report owner, I want to the create and initiate the entire report framework, assign roles, and control publishing settings, so that the rest of the stakeholders team can co-edit the report efficiently."**  
Core Responsibilities:
   - Initiate new reports, set overall formatting, visual theme
   - Assign multiple users to roles (e.g. content editor, finance accountant, designer, translator, reviewer, auditor) with corresponding permissions
   - Control functions like section lock, style lock, audit lock to prevent unauthorized edit, as well as freeze version before publication
   - Approve the final version before external submission
   - View version history
2. Legal Officer/ Company Secretary Officer  
User Story:
**"As a legal officer, I want to co-edit text, typeset, work on text styles/ headers/ paragraphing/ divider, and leave comments threads & tagging other teammates to work on it. I also want to manage graphics (upload to graphic library, insert to text and basic pic editing)."**
3. Finance team accountant  
User Story: **"As an accountant, I want to upload excel tables, map financial data to the report text,  have annotation/ footnote for certain data point and leaving comments threads & tagging other teammates to work on it, so that all numbers in the report text stay synced with the source data, and financial footnotes are accurately reflected without manual copy-paste."**
4. Senior Management Reviewer (eg. CFO/ financial controller, CEO)  
User Story:
**"As a reviewer, I want to review the final version and leaving comments threads & tagging other teammates to work on it but I cannot modify the content, so I can provide final approval before publishing the report."**
5. External Designer  
User Story:
**"As an external designer, I want to insert images and visual dividers from the image library and control layout, so that I can maintain brand consistency in visual formatting."**

These were written and submitted by our partner herself, with minor edits made for the sole sake of fitting Markdown formatting.

### Q5: Have you decided on how you will build it? Share what you know now or tell us the options you are considering.

We will be creating a web application, with a framework such as React or Django. For the backend, we will use MongoDB, so many users can access the data from different systems. We have identified many candidate libraries for Node.js and Python that take care of PDF processing, and will be selecting one after testing.

---

## Intellectual Property Confidentiality Agreement

We have decided to license the code under the MIT license, but not publicly release it. All project members and the partner shall retain joint copyright.

---

## Teamwork Details

### Q6: Have you met with your team?

To get to know each other better, our team of five played a couple rounds of Skribbl.io while in a discord call together, this exercise encouraged us to break the ice and get used to working with each other, it also was a fun way of seeing how people work under pressure, and led to us getting to know each other better.

![image](skribbl.png)

Some fun facts:

- Ray once met Alex Trebek, the game show host of jeopardy!  
- Harminder's been to 7 different countries and knows 3 languages.
- Dan spends 7+ hours bouldering a week.

### Q7: What are the roles & responsibilities on the team?

Describe the different roles on the team and the responsibilities associated with each role.

- Roles should reflect the structure of your team and be appropriate for your project. One person may have multiple roles.  
- Add role(s) to your Team-[Team_Number]-[Team_Name].csv file on the main folder.
- At least one person must be identified as the dedicated partner liaison. They need to have great organization and communication skills.
- Everyone must contribute to code. Students who don't contribute to code enough will receive a lower mark at the end of the term.

List each team member and:

- A description of their role(s) and responsibilities including the components they'll work on and non-software related work
- Why did you choose them to take that role? Specify if they are interested in learning that part, experienced in it, or any other reasons. Do no make things up. This part is not graded but may be reviewed later.

#### Roles

- **Backend:** Handles computation for report generation, communicates with the database, and interacts with APIs.
- **Frontend:** Handles user input, allows users to edit by taking in user actions and transmitting to the backend, enables preview and export of report.

#### Team members

- Mingxiao Wei: I will be responsible for the backend. I'm familiar with Python, and I hope to learn Django through contributing to the backend. Also, I'm interested in handling report generation, and I might be able to come up with machine learning solutions to it.
- Ray Chen: I will also be working on backend. I have good experience with SQL databases such as SQLite and Postgres, and I would like to learn how to use a NOSQL database like MongoDB, like we are considering using in this project.
- Harminder Singh: I will be responsible for the front end, leveraging React and Tailwind CSS to design responsive, accessible UIs, and I’m eager to deepen my skills in UI/UX design and data visualization.
- Dan Nguyen: I will be responsible for the front end. I have limited but foundational experience with React and Bootstrap, but am looking forward to expanding my front end skills and knowledge.

### Q8: How will you work as a team?

We will have two meetings per deliverable, one 2 weeks before the deliverable is due, and one on the week of the due date. These meetings will happen Monday night, and will be tracked with minutes as well as notes, both of which will be available on the repository.

### Q9: How will you organize your team?

We will primarily communicate on Discord. Our code will be tracked via GitHub, and responsibilities tracked and divided via Jira.

### Q10: What are the rules regarding how your team works?

**Communications:**

- Daily standup meeting through text making sure everyone is good and has the resources they need (5-10 minutes)
- Weekly formal meeting, through zoom if with partner or through discord if with team, will be documented in meeting notes
- Questions are asked via discord whenever necessary
- The Partner Liaison (TBD) schedules bi‑weekly check‑ins with the partner and emails a summary of progress.
- In addition to that, the partner is also in the discord available for quick questions/feedback to the project.

**Collaboration:**

- We use Jira to track meetings as well as action items in the form of user stories
- We split up the user stories based on priorities and assign them throughout a sprint(1-2 weeks)
- Every member must open and review at least one pull request per sprint as well as their assigned stories
- Missing/uncompleted stories will be discussed in the next sprint meeting.
- If a team member misses at least 2 stand up's without notice or fails to deliver an assigned task, the team lead (Dan) will reach out privately
- Continued non-contribution will escalate the issue to the TA where hopefully a solution can be found.

## Organisation Details

### Q11. How does your team fit within the overall team organisation of the partner?

- Our team functions as the product development, we are responsible for building the core features of the platform and insuring it works seamlessly.
- Examples include product development that includes developing new features, or quality assurance that includes developing features that test the product reliability, or software maintenance that includes fixing crucial bugs in the product.
- We fit the role because we are developing the MVP of this app with experience across the stack; we are directly coding everything without an existing codebase while aligning with the partner’s needs.

### Q12. How does your project fit within the overall product from the partner?

- Look at the big picture of the product and think about how your project fits into this product.
- Is your project the first step towards building this product? Is it the first prototype? Are you developing the frontend of a product whose backend is developed by the partner? Are you building the release pipelines for a product that is developed by the partner? Are you building a core feature set and take full ownership of these features?
- Our project will be the first "prototype" and will include both a frontend and backend component. We are developing a core feature set and will be taking full ownership of these features. This core feature set will be a subset of the full list of functionalities/features given by our partner, see below for details.

- You should also provide details of who else is contributing to what parts of the product, if you have this information. This is more important if the project that you will be working on has strong coupling with parts that will be contributed to by members other than your team (e.g., from a partner).
- We will be primarily working with one member of the CHKL (Collab Hong Kong Limited) team. This member will provide us with guidance in regards to the final features and required functionality of our project. This member does not come from a technical background, and will instead be providing us with expected inputs and their corresponding outputs (e.x. example auditing information, or completed annual reports, etc.). This member made it clear that we would not be working with any others on their team.

- You can be creative for these questions and even use a graphical or pictorial representation to demonstrate the fit.
- Briefly specify what your partner considers a success for this project. Do they want you to build specific features? Publish a usable product? Just a prototype? Be as specific as you can be at this point.
- Our partner expects some of the following functionality as requirements:
1. Upload & Data Ingestion
•	Drag-and-drop file upload (support DOCX, XLSX, CSV, PDF)
•	Real-time data import from financial systems (SAP, Oracle, Bloomberg)
•	OCR (Optical Character Recognition) for scanned documents
•	AI-powered data structuring (automatically recognize financial tables, figures, sections)
2. Intelligent Document Editor
•	Rich-text & financial formatting tools (automatic styling for headers, footers, tables)
•	AI-powered content suggestions (improve wording, standardize terminology)
•	Pre-built templates for annual reports, IPO documents, ESG reports
•	Autosave & Version History (track edits, revert changes, compare versions)
3. Compliance & Regulatory Standardization
•	Auto-format documents to comply with regulatory requirement, eg. IFRS, HKEX, SFC, ESG guidelines
•	Legal clause suggestion & validation (ensure standard disclosures are included)
•	Automated footnote & reference generation

To summarize, this semester we will deliver an **MVP** focusing on:

- **Report Framework & Role Management** – laying the foundation for multi-role collaboration.
- **Export & Preview** – generating print-ready PDFs and interactive web previews.
- **More TBD** – additional core features to be defined as a team.

## Potential Risks

### Q13. What are some potential risks to your project?

- Too many features in alloted timespan
  - Attempting to implement too many features within the allotted time may spread the team’s efforts too thin, especially since we only have 5 members, jeopardizing delivery of the core MVP functionality.
- security of data
  - Handling price-sensitive information and data without full security risks accidental exposure
- Technical skill gap
  - Variations in team member experience might lead to imbalanced workloads and misrepresentation of progress against user stories.
- Stylistic features and variations of the report to be generated might be challenging to account for

### Q14. What are some potential mitigation strategies for the risks you identified?

- Too many features in alloted timespan
  - Decide on features needed for MVP and stick to them, save extra features for later, the number one priority is to have a working MVP
- Security
  - Since the project is only being demo'd, and won't be publicly released when we're working on it, as long as we make it clear that these need to be improved before public release, we can omit some of them
  - Also things like encryption of files may be helpful, and ensuring sensitive information is stored locally and not on servers
- Technical Skill gap
- Assign tasks based on members strengths and swap if needed

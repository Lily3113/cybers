CyberShield Academy Project Plan 

1. Project Overview CyberShield Academy is a gamified cybersecurity learning platform aimed at educating users on recognizing phishing, weak passwords, social engineering, and safe internet habits through quizzes and mini-games. 

2. Features - Cyber Awareness Quizzes: Password safety, phishing, 2FA, device hygiene, pharming. - Gamified Challenges: Spot the scam, choose the right action, decode cyber puzzles. - Progress Tracking: Scoreboard, levels from Beginner to Expert. - Badge System: Earn badges like 'Phish Hunter' and 'Password Pro'. - Role-based Access: User and Admin roles with different permissions. - Admin Dashboard: Manage users, content, and view progress data.  

3. User Roles - User: Can access learning content, quizzes, and challenges. - Admin: Can manage content, view user progress, and moderate the platform. 

4. Page Layout - / : Landing page. - /learn : Quizzes and lessons. - /challenges : Interactive phishing and cybersecurity games. - /badges : Display earned achievements. - /admin : Admin dashboard (admin-only access). - /login : Authentication page. - /profile : User-specific progress and settings. 

5. Authentication Authentication is managed through Firebase Auth using email/password login. User roles are stored in Firestore, and role-based access control is enforced via client-side and server-side checks. 

6. APIs - Google Safe Browsing API: For real-time phishing URL detection. - Have I Been Pwned API (optional): To check data breaches. - OpenAI GPT or HuggingFace (optional): For AI-based user assistance. - Firebase: For authentication and data storage. 

7. React Steps - Setup React - Integrate Firebase Auth and Firestore. - Implement user role management. - Develop core learning and quiz components. 
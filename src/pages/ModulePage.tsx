import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, BookOpen, Clock, Award, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { getUserSession, updateSession, updateModuleProgress } from "@/utils/sessionManager";
import { ConfettiEffect } from "@/components/ConfettiEffect";

interface Module {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  estimated_time: string;
  total_lessons: number;
}

interface UserModuleProgress {
  completed_lessons: number;
  progress: number;
  status: string;
}

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty.toLowerCase()) {
    case 'beginner':
      return 'text-green-500';
    case 'intermediate':
      return 'text-yellow-500';
    case 'advanced':
      return 'text-red-500';
    default:
      return 'text-gray-500';
  }
};

const getLessonTopics = (moduleTitle: string, lessonNumber: number) => {
  const lessons: Record<string, any> = {
    "Phishing Defense Fundamentals": [
      {
        title: "Understanding Phishing Attacks",
        objectives: ["Define phishing and its variations", "Recognize common phishing indicators", "Understand attacker psychology"],
        sections: [
          { heading: "What is Phishing?", content: "Phishing is a cybercrime where attackers impersonate legitimate organizations to steal sensitive information. These attacks typically arrive via email, text messages, or fake websites designed to look authentic. Attackers exploit human psychology, creating urgency or fear to bypass rational thinking.", example: "An email claiming your bank account will be closed unless you verify your details immediately. The urgency creates panic, making you more likely to click malicious links." },
          { heading: "Types of Phishing", content: "Email phishing targets mass audiences with generic messages. Spear phishing targets specific individuals using personalized information. Whaling attacks target executives and high-value individuals. Smishing uses SMS, while vishing uses voice calls.", keyPoints: ["Email phishing: Mass distribution, generic content", "Spear phishing: Personalized, researched attacks", "Whaling: Targets C-level executives", "Smishing/Vishing: Mobile and phone-based"] }
        ],
        reminders: ["Always verify sender identity through official channels", "Hover over links before clicking to see actual URLs"],
        practiceTask: "Review your recent emails and identify any that show phishing characteristics. Practice analyzing sender addresses and link destinations."
      },
      {
        title: "Email Header Analysis",
        objectives: ["Read and interpret email headers", "Identify spoofed sender addresses", "Trace email origins"],
        sections: [
          { heading: "Anatomy of an Email Header", content: "Email headers contain routing information showing how a message traveled from sender to recipient. Headers include sender IP addresses, mail servers used, authentication results, and timestamps. Learning to read headers reveals the true source of suspicious emails.", example: "A header showing 'from: bank@legitimate-bank.com' but 'received from: malicious-server.ru' indicates spoofing." },
          { heading: "Key Header Fields", content: "The 'From' field can be easily faked. The 'Return-Path' shows where replies go. 'Received' fields trace the email's journey. SPF, DKIM, and DMARC results indicate authentication status.", keyPoints: ["From: Display name (easily spoofed)", "Return-Path: Actual sender address", "Received: Server chain (read bottom to top)", "Authentication-Results: SPF/DKIM/DMARC status"] }
        ],
        reminders: ["Check 'Received' fields from bottom to top", "Failed authentication is a major red flag"],
        practiceTask: "View full headers of emails in your inbox. Trace the path and check authentication results."
      },
      {
        title: "URL Analysis and Link Safety",
        objectives: ["Identify malicious URLs", "Understand URL shorteners", "Use safe link-checking techniques"],
        sections: [
          { heading: "Dissecting URLs", content: "URLs have multiple components: protocol (http/https), subdomain, domain, top-level domain, and path. Attackers use similar-looking domains (typosquatting), subdomains that mimic legitimate sites, or URL shorteners to hide destinations.", example: "paypa1.com (with number 1 instead of letter L) or accounts-verify.paypal-security.com (legitimate-sounding subdomain on malicious domain)." },
          { heading: "URL Red Flags", content: "Mismatched protocols (http instead of https for login pages), suspicious TLDs (.tk, .ml often used maliciously), excessive subdomains, and character substitutions (0 for O, 1 for l) indicate danger.", keyPoints: ["Check full domain, not just displayed text", "Hover without clicking to preview URLs", "Use URL scanning services for suspicious links", "Be wary of shortened URLs from unknown sources"] }
        ],
        reminders: ["The displayed text in links can differ from actual destination", "Always verify domain matches expected organization"],
        practiceTask: "Practice identifying fake URLs: which is real - amaz0n.com, amazon-security.com, or amazon.com?"
      },
      {
        title: "Social Engineering Tactics in Phishing",
        objectives: ["Recognize psychological manipulation", "Understand urgency and authority tactics", "Identify emotional triggers"],
        sections: [
          { heading: "Psychological Triggers", content: "Attackers exploit fear (account closure threats), greed (prize winnings), curiosity (mysterious packages), urgency (immediate action required), and authority (appearing as bosses or officials). These emotions bypass logical thinking.", example: "CEO fraud: An email appearing from your CEO urgently requesting a wire transfer, exploiting authority and urgency to skip normal verification procedures." },
          { heading: "Pretexting and Personalization", content: "Modern phishing uses open-source intelligence (OSINT) to create convincing scenarios. Attackers research targets on social media, company websites, and public records to build believable pretexts and personalized messages.", keyPoints: ["OSINT: Gathering public information about targets", "Pretext: Fabricated scenarios that seem plausible", "Personalization: Using real names, roles, projects", "Trust exploitation: Leveraging existing relationships"] }
        ],
        reminders: ["Pause and think when feeling urgency or emotion", "Verify requests through alternate communication channels"],
        practiceTask: "Review your social media profiles. What information could attackers use to craft convincing phishing attempts against you?"
      },
      {
        title: "Attachment Safety and File Analysis",
        objectives: ["Identify dangerous file types", "Use safe file handling practices", "Understand macro-based attacks"],
        sections: [
          { heading: "Dangerous Attachment Types", content: "Executable files (.exe, .bat, .com), scripts (.js, .vbs, .ps1), and Office documents with macros (.docm, .xlsm) can contain malware. PDFs can also harbor malicious scripts. Attackers often use double extensions or compress files to hide true file types.", example: "invoice.pdf.exe appears as 'invoice.pdf' in email clients that hide known extensions, tricking users into opening malware." },
          { heading: "Macro-Based Attacks", content: "Microsoft Office macros are powerful automation tools that can also execute malicious code. Attackers distribute Office documents requiring macro enablement, often with social engineering instructions claiming the document is 'protected' or 'encrypted'.", keyPoints: ["Never enable macros on unsolicited documents", "Check sender authenticity before opening attachments", "Use virus scanners on all downloads", "Be suspicious of password-protected archives"] }
        ],
        reminders: ["Scan attachments with updated antivirus before opening", "When in doubt, contact sender through known channels"],
        practiceTask: "Check your email client's security settings. Does it block dangerous file types? Is macro execution disabled by default?"
      },
      {
        title: "Browser Security and Safe Surfing",
        objectives: ["Configure browser security settings", "Recognize fake websites", "Use secure connections"],
        sections: [
          { heading: "HTTPS and SSL/TLS", content: "HTTPS encrypts data between your browser and websites, preventing eavesdropping. The padlock icon indicates encryption but doesn't guarantee legitimacy - phishing sites increasingly use HTTPS. Check the certificate details to verify the organization.", example: "A phishing site might have HTTPS but the certificate is issued to 'paypa1-security.com' not 'PayPal, Inc.'" },
          { heading: "Browser Extensions for Security", content: "Ad blockers prevent malicious ads, anti-tracking extensions protect privacy, password managers avoid keyloggers, and anti-phishing tools warn about suspicious sites. However, extensions themselves can be malicious - only install from trusted sources.", keyPoints: ["Use reputable ad blockers", "Enable built-in phishing protection", "Keep browser updated", "Review extension permissions carefully"] }
        ],
        reminders: ["Certificate warnings are serious - don't bypass them", "Bookmark important sites to avoid typosquatting"],
        practiceTask: "Review your browser extensions. Remove any you don't recognize or use. Check permissions on remaining ones."
      },
      {
        title: "Multi-Factor Authentication (MFA)",
        objectives: ["Understand MFA types and benefits", "Implement MFA properly", "Recognize MFA bypass techniques"],
        sections: [
          { heading: "MFA Methods", content: "SMS codes are convenient but vulnerable to SIM swapping. Authenticator apps (TOTP) generate time-based codes offline, offering better security. Hardware tokens provide the strongest protection. Biometrics work well for device access but can't be changed if compromised.", example: "Even if attackers phish your password, they can't access your account without also having your authenticator app or hardware token." },
          { heading: "MFA Bypass Attacks", content: "Attackers use real-time phishing sites that proxy your credentials and MFA codes to the legitimate site. MFA fatigue attacks spam approval notifications hoping you'll eventually accept. SIM swapping hijacks SMS codes.", keyPoints: ["Enable MFA on all critical accounts", "Use app-based or hardware MFA over SMS", "Never approve MFA prompts you didn't initiate", "Report unusual MFA requests immediately"] }
        ],
        reminders: ["MFA adds security but isn't foolproof", "Protect backup codes as carefully as passwords"],
        practiceTask: "Enable MFA on your most important accounts (email, banking, social media) using authenticator apps rather than SMS."
      },
      {
        title: "Incident Response and Reporting",
        objectives: ["Respond effectively to suspected phishing", "Report phishing attempts properly", "Minimize damage from successful attacks"],
        sections: [
          { heading: "If You Suspect Phishing", content: "Don't click links or download attachments. Don't reply to the message. Report it to your IT security team or email provider. Delete the message. If you're unsure, contact the supposed sender through official channels (not by replying).", example: "Received a suspicious 'bank' email? Call your bank using the number on your card (not the number in the email) to verify." },
          { heading: "If You've Been Compromised", content: "Act quickly to minimize damage. Change passwords immediately (from a clean device). Enable MFA if not already active. Check account activity for unauthorized actions. Notify your IT department, bank, or relevant authorities. Monitor for identity theft.", keyPoints: ["Immediate password change on all accounts", "Alert your financial institutions", "Document everything for reports", "Monitor credit reports and accounts"] }
        ],
        reminders: ["Quick action limits damage significantly", "Don't feel embarrassed - report all incidents"],
        practiceTask: "Create a response plan: who would you contact if you fell for a phishing attack? Save their contact information now."
      }
    ],
    "Password Security Mastery": [
      {
        title: "Password Fundamentals",
        objectives: ["Understand password entropy", "Learn why passwords fail", "Master password best practices"],
        sections: [
          { heading: "What Makes Passwords Strong?", content: "Password strength comes from length, complexity, and unpredictability. A 12-character random password with mixed cases, numbers, and symbols takes centuries to crack with current technology. However, 'password123' takes milliseconds. Length matters more than complexity - a 20-character passphrase beats a complex 8-character password.", example: "'Tr0ub4dor&3' seems strong but is actually weak due to predictable substitutions. 'correct horse battery staple' is much stronger despite being all lowercase." },
          { heading: "Common Password Mistakes", content: "Using personal information (birthdays, names, pet names), common patterns (qwerty, 123456), predictable substitutions (@ for a, 0 for o), reusing passwords across sites, and sharing passwords are all critical vulnerabilities.", keyPoints: ["Minimum 12 characters, preferably 16+", "Truly random or random-word combination", "Unique password for every account", "Never share passwords or write them down insecurely"] }
        ],
        reminders: ["Password complexity requirements don't guarantee security", "The best password is one you don't have to remember (use a manager)"],
        practiceTask: "Evaluate your most important passwords. How many are reused? How long are they? Make a list of accounts needing password updates."
      },
      {
        title: "Password Managers",
        objectives: ["Choose and set up a password manager", "Generate strong unique passwords", "Secure your password vault"],
        sections: [
          { heading: "Why Use Password Managers", content: "Password managers generate, store, and autofill unique complex passwords for every account. You only need to remember one master password. They prevent keyloggers (by autofilling), protect against phishing (by only filling on correct domains), and eliminate password reuse.", example: "Instead of remembering weak passwords for 100+ accounts, remember one strong master password and let the manager handle the rest." },
          { heading: "Choosing a Password Manager", content: "Popular options include 1Password, Bitwarden, LastPass, and Dashlane. Consider factors like cross-platform support, security audits, cost, family sharing, and whether cloud or local storage fits your needs. All major options use strong encryption.", keyPoints: ["Choose reputable, audited solutions", "Enable MFA on your password manager", "Use a strong, memorable master password", "Store backup codes securely offline"] }
        ],
        reminders: ["Your master password must be both strong and memorable", "Regularly back up your password database"],
        practiceTask: "Research password managers, choose one, and set it up with a strong master password. Enable MFA on the password manager itself."
      },
      {
        title: "Creating Strong Master Passwords",
        objectives: ["Design memorable yet strong passwords", "Use passphrases effectively", "Avoid common pitfalls"],
        sections: [
          { heading: "Passphrase Methods", content: "Diceware uses random word selection from a word list, generating high entropy while remaining memorable. The sentence method takes first letters from a memorable sentence. Random word combinations create length without complexity. For master passwords, aim for at least 4-5 random words or equivalent entropy.", example: "Diceware: 'climate-giggle-renovate-thorn-jersey' is much easier to remember than 'K7$mP9@x' yet far more secure due to length." },
          { heading: "Testing Password Strength", content: "Use tools like 'How Secure Is My Password' or zxcvbn to evaluate password strength. These tools estimate cracking time based on password patterns, dictionary words, and common substitutions. Don't use these tools for real passwords, only for testing concepts.", keyPoints: ["Length beats complexity for memorability and security", "Random selection is crucial - don't pick 'meaningful' words", "Test concepts, not actual passwords, with online tools", "Consider password entropy: more bits = stronger"] }
        ],
        reminders: ["Your master password is everything - take time to choose well", "Write it down once while learning, then destroy the paper"],
        practiceTask: "Create a master password using the Diceware method. Practice typing it repeatedly until it's memorized."
      },
      {
        title: "Password Recovery and Backup",
        objectives: ["Set up secure password recovery", "Manage backup codes", "Plan for emergency access"],
        sections: [
          { heading: "Emergency Access Planning", content: "What happens if you forget your master password or can't access your password manager? Set up emergency access contacts, print backup codes, use recovery keys, and consider sharing a sealed envelope with a trusted person. Balance security with accessibility.", example: "Store an encrypted backup of your password database on a USB drive in a safe deposit box, with recovery instructions." },
          { heading: "Security Questions", content: "Security questions are often weak - answers are guessable or findable on social media. Instead of truthful answers, treat them as additional passwords. Store these 'fake' answers in your password manager.", keyPoints: ["Treat security questions as passwords", "Don't use truthful answers that can be researched", "Store 'answers' in your password manager", "Enable MFA to avoid relying on security questions"] }
        ],
        reminders: ["Balance security with recoverability", "Test your recovery process before you need it"],
        practiceTask: "Set up emergency access features in your password manager. Create and securely store backup codes."
      },
      {
        title: "Account Security Beyond Passwords",
        objectives: ["Implement defense in depth", "Secure password reset mechanisms", "Monitor account activity"],
        sections: [
          { heading: "Securing Password Reset", content: "Password reset mechanisms are often the weakest link. Use a secure, unique email address as your recovery email. Enable MFA on this email. Use strong security questions (fake answers). Consider using a dedicated email for password recovery that's never used for normal communication.", example: "Attackers often target recovery email addresses rather than the main account, as recovery emails often have weaker security but full account reset capabilities." },
          { heading: "Account Monitoring", content: "Regularly review account login history, active sessions, and connected devices. Enable login notifications. Check for unauthorized password changes, email forwarding rules, or application permissions. Many breaches go unnoticed for months because users don't check activity logs.", keyPoints: ["Enable login alerts on all accounts", "Review active sessions monthly", "Check connected apps and revoke unused ones", "Monitor for unusual account activity"] }
        ],
        reminders: ["Strong passwords are just one layer of security", "Regular monitoring catches compromises early"],
        practiceTask: "Review login activity and active sessions on your email and social media accounts. Look for unfamiliar devices or locations."
      },
      {
        title: "Password Breach Response",
        objectives: ["Detect compromised passwords", "Respond to data breaches", "Use breach notification services"],
        sections: [
          { heading: "Have I Been Pwned", content: "Services like Have I Been Pwned (HIBP) track password breaches affecting billions of accounts. You can check if your email addresses or passwords appear in known breaches. Many password managers integrate HIBP to alert you to compromised passwords.", example: "The 2013 Adobe breach exposed 153 million accounts. If you used the same password elsewhere, those accounts are also at risk." },
          { heading: "Breach Response Steps", content: "When notified of a breach: immediately change the password on the affected account. Change passwords on any accounts sharing that password. Enable MFA if available. Monitor the account for suspicious activity. Consider if personal information was exposed (not just passwords).", keyPoints: ["Change password immediately on breached service", "Change on ALL services sharing that password", "Enable MFA", "Monitor for fraud or identity theft", "Consider credit freeze if sensitive data exposed"] }
        ],
        reminders: ["Assume breaches will happen - unique passwords limit damage", "Don't wait for notification - proactively check HIBP"],
        practiceTask: "Check your email addresses on haveibeenpwned.com. For any breaches found, change those passwords if you haven't already."
      }
    ],
    "Social Engineering Awareness": [
      {
        title: "Introduction to Social Engineering",
        objectives: ["Define social engineering", "Understand attacker psychology", "Recognize manipulation tactics"],
        sections: [
          { heading: "What is Social Engineering?", content: "Social engineering exploits human psychology rather than technical vulnerabilities. Attackers manipulate people into divulging confidential information or performing actions that compromise security. It's often easier to trick a person than hack a system.", example: "An attacker calls pretending to be IT support, creating urgency about a 'security breach,' and convinces an employee to share their password to 'verify the account.'" },
          { heading: "Why Social Engineering Works", content: "Humans are wired to be helpful, trust authority, respond to urgency, and follow social norms. Attackers exploit cognitive biases, emotional responses, and workplace pressures. Even security-aware people can fall victim when manipulated skillfully.", keyPoints: ["Authority: People follow those who appear to be in charge", "Urgency: Pressure reduces critical thinking", "Social proof: If others do it, it seems safe", "Reciprocity: Favors create obligation", "Scarcity: Limited time/availability creates panic"] }
        ],
        reminders: ["Technical controls can't prevent social engineering", "Anyone can be targeted - awareness is key defense"],
        practiceTask: "Think of a time you were pressured into a quick decision. How did urgency affect your judgment? Apply this to security scenarios."
      },
      {
        title: "Pretexting Attacks",
        objectives: ["Identify pretexting scenarios", "Verify identities effectively", "Protect sensitive information"],
        sections: [
          { heading: "Creating Believable Pretexts", content: "Pretexting involves fabricating a scenario to gain trust and extract information. Attackers research targets, create elaborate backstories, and use inside knowledge to appear legitimate. They might impersonate coworkers, vendors, IT staff, or executives.", example: "An attacker calls claiming to be from your company's HR department, mentioning recent company events to build credibility, then requesting personal information for 'updated records.'" },
          { heading: "Verification Techniques", content: "Always verify identities through independent channels. If someone calls claiming to be from IT, hang up and call IT directly. Don't use contact information provided by the caller. Verify requests through company directories or known channels. Ask questions only the real person would know.", keyPoints: ["Verify through independent trusted channels", "Don't use contact info provided by the requester", "Be suspicious of unsolicited requests", "Confirm unusual requests with supervisors", "When in doubt, politely decline and verify"] }
        ],
        reminders: ["It's okay to say no or ask for verification", "Legitimate callers will understand security precautions"],
        practiceTask: "Develop verification questions for your organization. What could you ask to verify someone's identity? Share with your team."
      },
      {
        title: "Baiting and Quid Pro Quo",
        objectives: ["Recognize baiting tactics", "Understand exchange-based manipulation", "Avoid physical security breaches"],
        sections: [
          { heading: "Baiting Attacks", content: "Baiting offers something enticing to lure victims into a trap. This includes infected USB drives labeled 'Confidential Salaries' left in parking lots, free software downloads containing malware, or fake prize notifications requiring personal information.", example: "An attacker leaves USB drives labeled 'Executive Salary Info 2024' near company entrances. Curious employees plug them in, installing malware that gives attackers network access." },
          { heading: "Quid Pro Quo Tactics", content: "Attackers offer services or benefits in exchange for information or access. This might be fake tech support offering help in exchange for remote access, surveys offering gift cards for personal information, or favors that create a sense of obligation.", keyPoints: ["Never plug in unknown USB devices", "Be skeptical of unsolicited offers", "No legitimate organization gives prizes for personal info", "Free can be very expensive", "If it seems too good to be true, it probably is"] }
        ],
        reminders: ["Destroy or turn in found USB drives - never plug them in", "Report suspicious devices to security"],
        practiceTask: "Audit your workspace. Are there unmarked USB drives? Unknown devices connected to computers? Report findings to IT security."
      },
      {
        title: "Tailgating and Physical Security",
        objectives: ["Prevent unauthorized physical access", "Challenge strangers appropriately", "Maintain security awareness in office"],
        sections: [
          { heading: "Tailgating Techniques", content: "Tailgating (or piggybacking) occurs when unauthorized individuals follow authorized personnel into restricted areas. Attackers exploit politeness - people hold doors open. They may carry boxes, appear busy, or claim to have forgotten their badge.", example: "An attacker wearing a delivery uniform and carrying packages waits near a secure door. An employee holds the door open to be helpful, bypassing security controls." },
          { heading: "Challenging Politely", content: "Organizations need a culture where challenging unknown individuals is expected and respected. Offer to help strangers reach reception rather than letting them in. Report people without visible credentials. Use mantrap doors and security procedures consistently.", keyPoints: ["Always use your own credentials - don't hold doors", "Offer to escort visitors to reception", "Challenge people without visible badges politely", "Report tailgating attempts to security", "Lead by example - follow all security procedures"] }
        ],
        reminders: ["Politeness shouldn't compromise security", "Security is everyone's responsibility"],
        practiceTask: "Observe your workplace. How often do people hold doors or let in strangers? Discuss improving security culture with your team."
      },
      {
        title: "CEO Fraud and Business Email Compromise",
        objectives: ["Recognize executive impersonation", "Verify high-stakes requests", "Implement financial controls"],
        sections: [
          { heading: "How CEO Fraud Works", content: "Attackers impersonate executives to request urgent wire transfers or sensitive information. They research organizational structures, identify decision-makers, learn about projects and relationships, then craft convincing urgent requests that bypass normal procedures.", example: "An email appearing from the CEO to the CFO: 'I'm in a meeting but need you to immediately wire $500K to this account for an urgent acquisition. Keep this confidential.' Pressure and authority override protocol." },
          { heading: "Financial Controls", content: "Implement multi-person authorization for large transfers, verify requests through separate communication channels, maintain procedures even under pressure, educate finance teams about BEC, and use out-of-band verification for unusual requests.", keyPoints: ["Never bypass financial controls due to urgency", "Verify requests through known phone numbers", "Dual authorization for large transactions", "Be suspicious of urgent confidentiality requests", "Create safe channels for questioning leadership"] }
        ],
        reminders: ["Real executives will understand security verification", "Fraudsters create urgency to prevent verification"],
        practiceTask: "Review your organization's financial approval processes. Are there scenarios where procedures might be bypassed? Strengthen weak points."
      },
      {
        title: "Phone-Based Social Engineering (Vishing)",
        objectives: ["Identify vishing attempts", "Handle suspicious calls safely", "Protect information over phone"],
        sections: [
          { heading: "Vishing Techniques", content: "Voice phishing uses phone calls to extract information or convince victims to take actions. Attackers spoof caller ID, use VoIP to mask locations, create background noise for authenticity, and script conversations to guide victims toward their goals.", example: "A call appears to be from your bank's fraud department, complete with hold music and professional-sounding representative, urgently requesting you to verify account details to 'prevent' fraudulent charges." },
          { heading: "Protecting Yourself on Calls", content: "Never give sensitive information on incoming calls. If someone claims to be from an organization, hang up and call the official number. Be suspicious of urgent requests, threats, or prizes. Record caller information and report suspicious calls.", keyPoints: ["Don't trust caller ID - it's easily spoofed", "Hang up and call back on official numbers", "Never provide account numbers or passwords on inbound calls", "Be extremely suspicious of urgency or threats", "Report vishing attempts to authorities"] }
        ],
        reminders: ["Legitimate organizations don't request sensitive info by phone", "Taking time to verify doesn't make you paranoid"],
        practiceTask: "Create a phone security policy for yourself and your family. How will you handle suspicious calls? Practice with role-playing."
      },
      {
        title: "Social Media Intelligence Gathering",
        objectives: ["Understand OSINT techniques", "Protect personal information online", "Manage digital footprint"],
        sections: [
          { heading: "What Attackers Learn from Social Media", content: "Public social media posts reveal employer, job role, coworkers, relationships, hobbies, schedule, travel plans, family members, pet names, and more. Attackers piece together information from multiple sources to build detailed profiles for targeted attacks.", example: "Your LinkedIn shows your company and role. Facebook shows your pet's name and travel dates. Twitter shows your complaints about work. An attacker combines these to craft a convincing, personalized spear phishing email." },
          { heading: "Privacy Settings and Practices", content: "Review privacy settings regularly on all platforms. Limit who can see posts, contact info, and friend lists. Don't accept unknown connection requests. Be cautious about sharing personal information publicly. Consider what attackers could infer from your posts.", keyPoints: ["Review privacy settings quarterly", "Think before posting personal information", "Limit audience for sensitive posts", "Don't share travel plans until you return", "Be selective about connection requests", "Remember: 'friends of friends' is still public"] }
        ],
        reminders: ["Even 'private' posts can leak through screenshots or breaches", "Information from multiple sources creates detailed profiles"],
        practiceTask: "Audit your social media presence. What could someone learn about you? Tighten privacy settings and remove risky information."
      },
      {
        title: "Trust Exploitation in Remote Work",
        objectives: ["Secure remote work communications", "Verify identities in virtual environments", "Maintain security culture remotely"],
        sections: [
          { heading: "Remote Work Vulnerabilities", content: "Remote work reduces informal verification opportunities. Video calls can be spoofed with deepfakes. Chat platforms are easily impersonated. Home networks may lack corporate security controls. Isolation makes people more susceptible to social engineering.", example: "An attacker joins a Zoom call with a name matching an employee, keeps camera off citing 'technical issues,' and listens to sensitive discussions or participates in decisions." },
          { heading: "Securing Virtual Collaboration", content: "Use authenticated platforms with waiting rooms. Verify unexpected participants through separate channels. Be cautious about sharing screens with sensitive information. Use proper authentication for file sharing. Maintain security awareness even in casual virtual settings.", keyPoints: ["Enable waiting rooms and authentication", "Verify unexpected meeting participants", "Be mindful of screen sharing content", "Use secure file sharing platforms", "Don't discuss sensitive topics in unverified meetings", "Report suspicious participants immediately"] }
        ],
        reminders: ["Security doesn't take holidays or go remote", "Virtual interactions need same verification as physical"],
        practiceTask: "Review your remote meeting security settings. Enable authentication and waiting rooms. Establish team protocols for verifying participants."
      },
      {
        title: "Insider Threats and Trust Boundaries",
        objectives: ["Understand insider threat types", "Balance trust with security", "Recognize compromised colleagues"],
        sections: [
          { heading: "Types of Insider Threats", content: "Malicious insiders intentionally harm organizations. Negligent insiders accidentally cause breaches through carelessness. Compromised insiders have been socially engineered or had accounts taken over. Each requires different detection and response strategies.", example: "A departing employee downloads customer data before leaving, or an employee's credentials are phished, allowing attackers to access systems appearing as a legitimate user." },
          { heading: "Implementing Least Privilege", content: "Give users minimum access needed for their roles. Regularly review and update permissions. Monitor for unusual access patterns. Implement separation of duties for sensitive operations. Use time-limited access for temporary needs.", keyPoints: ["Principle of least privilege: minimum necessary access", "Regular access reviews and updates", "Monitor for privilege escalation attempts", "Separate duties for sensitive operations", "Automated alerts for unusual access patterns", "Exit procedures revoke access immediately"] }
        ],
        reminders: ["Trust doesn't mean unrestricted access", "Monitor and verify without micromanaging"],
        practiceTask: "Review your own access permissions. Do you have access you don't need? Request appropriate access levels for your actual role."
      },
      {
        title: "Building Security Culture",
        objectives: ["Promote security awareness", "Create reporting mechanisms", "Learn from incidents without blame"],
        sections: [
          { heading: "Security as Shared Responsibility", content: "Security isn't just IT's job - everyone plays a role. Create a culture where security questions are encouraged, reporting is rewarded, and mistakes are learning opportunities. Regular training, simulated attacks, and open communication build resilience.", example: "An organization runs periodic phishing simulations, but uses results for training rather than punishment. Employees who click receive immediate education, not discipline, encouraging honest reporting of real incidents." },
          { heading: "Effective Reporting Systems", content: "Make reporting easy and confidential. Respond quickly to reports. Provide feedback on reported incidents. Protect reporters from retaliation. Celebrate security consciousness. Share lessons learned (anonymized) across the organization.", keyPoints: ["Easy, confidential reporting channels", "Quick response and feedback", "No punishment for honest mistakes", "Celebrate security awareness", "Share lessons learned organization-wide", "Regular training and simulations"] }
        ],
        reminders: ["Fear of punishment prevents reporting", "Security culture prevents more attacks than technology alone"],
        practiceTask: "Evaluate your organization's security culture. Is reporting encouraged? Are there clear channels? Propose improvements to leadership."
      }
    ],
    "Secure Browsing Practices": [
      {
        title: "Browser Security Fundamentals",
        objectives: ["Understand browser security architecture", "Configure security settings", "Recognize browser warnings"],
        sections: [
          { heading: "How Browsers Protect You", content: "Modern browsers include sandboxing (isolating web content from your system), same-origin policy (preventing sites from accessing each other's data), automatic updates, phishing protection, and malware scanning. Understanding these protections helps you use them effectively.", example: "When you see a 'Not Secure' warning on a login page, your browser is alerting you that the connection isn't encrypted - credentials would be sent in plain text." },
          { heading: "Essential Security Settings", content: "Enable automatic updates, use strong content security policies, block pop-ups, disable plugins you don't need, clear cache and cookies regularly, and use private browsing for sensitive tasks. Different browsers have varying security features - research your browser's options.", keyPoints: ["Enable automatic browser updates", "Block third-party cookies", "Disable unnecessary plugins", "Enable phishing/malware protection", "Use password-protected browser profiles", "Consider privacy-focused browsers"] }
        ],
        reminders: ["Never bypass security warnings without understanding them", "Update your browser as soon as updates are available"],
        practiceTask: "Review your browser's security settings now. Enable all available protections and remove unnecessary extensions."
      },
      {
        title: "HTTPS and Certificate Security",
        objectives: ["Understand SSL/TLS certificates", "Verify website authenticity", "Recognize certificate warnings"],
        sections: [
          { heading: "What HTTPS Protects", content: "HTTPS encrypts data in transit, preventing eavesdropping and tampering. The certificate proves the server's identity (to some extent). However, HTTPS doesn't mean a site is safe - phishing sites increasingly use HTTPS. The padlock shows encryption, not trustworthiness.", example: "Both 'paypal.com' and 'paypa1-security.com' can have valid HTTPS certificates and padlocks, but only one is legitimate PayPal." },
          { heading: "Certificate Verification", content: "Click the padlock to view certificate details. Check the certificate is issued to the expected organization. Look for extended validation (EV) certificates showing company name in green. Be suspicious of certificates issued to individuals for company sites.", keyPoints: ["HTTPS = encrypted, not necessarily safe", "Check certificate details, not just the padlock", "Certificate warnings indicate serious issues", "Never proceed through certificate errors on sensitive sites", "Understand different certificate types and validation levels"] }
        ],
        reminders: ["HTTPS on malicious sites protects attackers too", "Certificate errors are serious - don't bypass them"],
        practiceTask: "Visit your bank's website and examine its certificate. Note the issuer, validation type, and expiration date. Compare to a random website."
      },
      {
        title: "Cookie Management and Tracking",
        objectives: ["Understand cookies and tracking", "Manage cookies effectively", "Protect privacy online"],
        sections: [
          { heading: "Types of Cookies", content: "First-party cookies are set by the site you visit. Third-party cookies are set by external domains (ads, analytics) and track you across sites. Session cookies expire when you close the browser. Persistent cookies remain on your device. Secure and HttpOnly cookies have additional protections.", example: "You visit a news site. First-party cookies remember your login. Third-party ad network cookies track your visit, then show related ads when you visit other sites." },
          { heading: "Privacy Controls", content: "Block third-party cookies to limit tracking. Regularly clear cookies and cache. Use private/incognito mode for sensitive browsing (though it's not completely private). Consider using privacy-focused browsers or extensions that block trackers.", keyPoints: ["First-party cookies: often necessary for functionality", "Third-party cookies: primarily for tracking and ads", "Private mode: prevents local history, not network monitoring", "Use cookie management extensions", "Understand privacy trade-offs", "Clear cookies from untrusted sites"] }
        ],
        reminders: ["Blocking all cookies breaks many websites", "Private browsing doesn't hide activity from ISPs or websites"],
        practiceTask: "Install a privacy extension like Privacy Badger or uBlock Origin. Browse normally and review what tracking attempts are blocked."
      },
      {
        title: "DNS Security and Privacy",
        objectives: ["Understand DNS and its security implications", "Configure secure DNS", "Protect against DNS attacks"],
        sections: [
          { heading: "DNS Basics and Risks", content: "DNS translates domain names to IP addresses. Your ISP's DNS sees every website you visit. DNS can be hijacked to redirect you to malicious sites. DNS cache poisoning can affect many users. Unencrypted DNS requests reveal your browsing history to network observers.", example: "An attacker performs DNS cache poisoning, causing 'yourbank.com' to resolve to their server. Victims are redirected to a fake banking site without noticing the correct URL." },
          { heading: "DNS over HTTPS (DoH)", content: "DoH encrypts DNS queries, hiding them from ISPs and network snoopers. Major browsers support DoH, using providers like Cloudflare or Google. However, DoH can bypass network security controls, concerning some organizations. Balance privacy with security needs.", keyPoints: ["Standard DNS is unencrypted and visible", "DoH encrypts DNS queries for privacy", "Consider reputable DNS providers", "Some organizations block DoH for security monitoring", "Configure DoH in browser or system settings"] }
        ],
        reminders: ["Your ISP sees all your DNS queries by default", "DoH improves privacy but may conflict with corporate security"],
        practiceTask: "Configure DNS over HTTPS in your browser. Test with dnsleaktest.com to verify your DNS provider and encryption."
      },
      {
        title: "Browser Extensions and Add-ons",
        objectives: ["Evaluate extension security", "Manage extension permissions", "Avoid malicious extensions"],
        sections: [
          { heading: "Extension Risks", content: "Extensions have powerful permissions - they can read all page content, modify pages, intercept network traffic, and access passwords. Malicious or compromised extensions can steal data, inject ads, or install malware. Even legitimate extensions can have vulnerabilities or be sold to malicious actors.", example: "A popular ad-blocker extension is sold to a new company, which updates it to inject ads and collect browsing data from millions of users who trusted the original developer." },
          { heading: "Safe Extension Practices", content: "Only install extensions from official stores. Check developer reputation and reviews. Review permissions before installing - if an extension requests more than it should need, be suspicious. Regularly audit installed extensions. Remove unused extensions immediately.", keyPoints: ["Minimize extension count", "Review permissions carefully", "Check developer reputation", "Read reviews and permissions changes", "Audit extensions quarterly", "Remove unused extensions immediately", "Keep extensions updated"] }
        ],
        reminders: ["More extensions = larger attack surface", "Popular doesn't mean safe - verify independently"],
        practiceTask: "Audit your browser extensions right now. Remove any you don't actively use. Review permissions on remaining ones."
      },
      {
        title: "Download Safety and File Verification",
        objectives: ["Safely download files", "Verify file integrity", "Avoid drive-by downloads"],
        sections: [
          { heading: "Safe Download Practices", content: "Only download from official sources. Verify download URLs carefully. Check file hashes when provided. Scan downloads with updated antivirus before opening. Be suspicious of executable files (.exe, .dmg, .app). Watch for double extensions (file.pdf.exe).", example: "You search for 'video player download' and see ads for fake versions loaded with malware above the real developer's website. The fake site uses a similar URL and design." },
          { heading: "Verifying File Integrity", content: "Developers often provide checksums (SHA-256 hashes) for downloads. After downloading, calculate the file's hash and compare. Matching hashes prove the file wasn't tampered with. This is crucial for security software, operating systems, and sensitive applications.", keyPoints: ["Download only from official sources", "Verify URLs carefully", "Check file hashes when provided", "Scan all downloads with antivirus", "Be suspicious of unexpected downloads", "Understand file extensions and types"] }
        ],
        reminders: ["Search results can be manipulated - verify before downloading", "File scanner findings should never be ignored"],
        practiceTask: "Download a file from a legitimate source that provides a SHA-256 hash. Calculate the hash and verify it matches."
      },
      {
        title: "Web Application Security",
        objectives: ["Understand web application risks", "Protect accounts on web services", "Recognize malicious web content"],
        sections: [
          { heading: "Common Web Vulnerabilities", content: "Cross-site scripting (XSS) injects malicious scripts into web pages. SQL injection attacks manipulate databases. Cross-site request forgery (CSRF) tricks you into performing unwanted actions. As a user, you can't fix these issues, but awareness helps you recognize when sites might be compromised.", example: "An attacker injects XSS into a forum post. When you view the post, the malicious script runs in your browser, potentially stealing your session cookies and hijacking your account." },
          { heading: "Protecting Yourself", content: "Use browsers with XSS protection. Don't click suspicious links even on trusted sites. Log out of sensitive sites when finished. Don't stay logged in to multiple sites simultaneously when possible. Be cautious about what sites you trust with permissions (location, camera, etc.).", keyPoints: ["Modern browsers have some XSS protection", "Log out of sensitive sites when done", "Be selective with site permissions", "Suspicious content even on trusted sites is risky", "Report security issues to site administrators"] }
        ],
        reminders: ["Trusted sites can host malicious content from attackers", "Browser security features help but aren't perfect"],
        practiceTask: "Review what permissions you've granted websites (location, notifications, camera). Revoke any you don't need."
      }
    ],
    "Advanced Threat Detection": [
      {
        title: "Introduction to Advanced Persistent Threats (APTs)",
        objectives: ["Define APTs and their characteristics", "Understand attacker motivations", "Recognize APT tactics"],
        sections: [
          { heading: "What are APTs?", content: "Advanced Persistent Threats are sophisticated, long-term targeted attacks typically conducted by nation-states or organized crime groups. Unlike opportunistic attacks, APTs specifically target organizations for espionage, sabotage, or financial gain. They use custom malware, multiple attack vectors, and maintain persistent access for months or years.", example: "APT29 (Cozy Bear) breached multiple government agencies and private companies over several years, using custom malware, supply chain attacks, and patient reconnaissance to steal sensitive data undetected." },
          { heading: "APT Attack Lifecycle", content: "Initial reconnaissance researches targets. Initial compromise gains foothold through phishing, vulnerabilities, or supply chain. Establish foothold installs persistent backdoors. Escalate privileges gains admin access. Internal reconnaissance maps the network. Lateral movement spreads to other systems. Maintain presence uses multiple backdoors. Complete mission exfiltrates data or deploys payloads.", keyPoints: ["Reconnaissance: Long-term target research", "Compromise: Multiple sophisticated entry methods", "Persistence: Multiple redundant backdoors", "Privilege escalation: Patient, methodical", "Data exfiltration: Slow, stealthy, encrypted"] }
        ],
        reminders: ["APTs focus on avoiding detection over speed", "Traditional security tools may miss APT activities"],
        practiceTask: "Research a famous APT (Stuxnet, APT1, APT29). Identify their tactics, targets, and timeline. What detection opportunities existed?"
      },
      {
        title: "Malware Analysis Fundamentals",
        objectives: ["Understand malware types and functions", "Learn basic analysis techniques", "Recognize malware indicators"],
        sections: [
          { heading: "Malware Categories", content: "Viruses attach to files and replicate. Worms spread independently across networks. Trojans disguise as legitimate software. Ransomware encrypts files for extortion. Spyware monitors activities. Rootkits hide deep in systems. Botnets create networks of compromised machines. Each requires different detection and removal approaches.", example: "Emotet began as a banking trojan but evolved into a botnet infrastructure that delivered other malware including ransomware, creating a 'malware-as-a-service' platform." },
          { heading: "Static vs Dynamic Analysis", content: "Static analysis examines malware without executing it - reviewing code, strings, imports, and structure. Dynamic analysis executes malware in a sandbox environment to observe behavior. Both approaches complement each other, as malware often includes anti-analysis techniques to evade detection.", keyPoints: ["Static: Safe but limited, malware can be obfuscated", "Dynamic: Shows real behavior but malware may detect sandboxes", "Combine both for comprehensive analysis", "Use isolated analysis environments", "Document findings thoroughly"] }
        ],
        reminders: ["Never analyze malware on production systems", "Modern malware detects analysis environments"],
        practiceTask: "Using a safe online sandbox (like hybrid-analysis.com), submit a suspicious file and review the analysis results. Note behavioral indicators."
      },
      {
        title: "Network Traffic Analysis",
        objectives: ["Analyze network traffic for threats", "Use packet capture tools", "Recognize abnormal patterns"],
        sections: [
          { heading: "Network Monitoring Basics", content: "Network traffic analysis examines data flows to identify malicious activity. Tools like Wireshark capture packets, while SIEMs aggregate logs for pattern analysis. Key indicators include unusual destinations, abnormal data volumes, suspicious protocols, and encrypted traffic to unexpected locations.", example: "Malware performing DNS tunneling shows hundreds of DNS queries to odd-looking domains. Each query contains encoded data, exfiltrating information through a typically-allowed protocol." },
          { heading: "Indicators of Compromise in Traffic", content: "Beaconing shows regular communication intervals to external IPs. Data exfiltration appears as large outbound transfers. Lateral movement involves unusual internal connections. Command and control traffic often uses non-standard ports or protocols. Geographic anomalies like connections to unusual countries warrant investigation.", keyPoints: ["Baseline normal traffic patterns first", "Look for regularity (beaconing)", "Monitor outbound data volumes", "Track connections to new/suspicious IPs", "Investigate protocol anomalies", "Geo-location of communications matters"] }
        ],
        reminders: ["Establish baselines before hunting anomalies", "Encrypted traffic can hide malicious content"],
        practiceTask: "Capture your home network traffic with Wireshark for 10 minutes. Identify different protocols and destinations. Note any surprises."
      },
      {
        title: "Log Analysis and SIEM",
        objectives: ["Understand log types and importance", "Analyze logs for security events", "Use correlation to detect attacks"],
        sections: [
          { heading: "Types of Security Logs", content: "System logs record OS events, logins, and errors. Application logs track software activities. Security logs capture authentication and authorization. Network logs show connections and traffic. Web logs detail HTTP requests. Firewall logs record blocked/allowed connections. Aggregating and correlating these logs reveals attack patterns.", example: "An attacker uses valid credentials (compromised through phishing). Individual logs show normal activity, but correlation reveals: login from new country, privilege escalation attempts, unusual file access, and large data transfer - collectively indicating compromise." },
          { heading: "SIEM Capabilities", content: "Security Information and Event Management (SIEM) systems aggregate logs from multiple sources, normalize different formats, apply correlation rules to detect attack patterns, provide real-time alerts, enable forensic investigation, and demonstrate compliance. SIEMs transform log noise into actionable intelligence.", keyPoints: ["Log aggregation from all sources", "Normalization for consistent analysis", "Real-time correlation and alerting", "Long-term retention for forensics", "Compliance reporting", "Threat intelligence integration"] }
        ],
        reminders: ["Logs are only useful if monitored and analyzed", "Volume can be overwhelming - prioritize critical sources"],
        practiceTask: "Review your system's security logs. Identify your own login events, failed attempts (if any), and other activities. Get comfortable with log formats."
      },
      {
        title: "Behavioral Analysis and Anomaly Detection",
        objectives: ["Understand behavioral baselines", "Detect anomalous activities", "Reduce false positives"],
        sections: [
          { heading: "Establishing Baselines", content: "Normal behavior varies by organization, user role, system, and time. Baselines establish what's typical: normal login times, usual data access patterns, standard network connections, typical process behaviors. Deviations from baseline trigger investigation, though not all anomalies indicate attacks.", example: "A finance employee typically accesses 10-20 customer records daily during business hours. Suddenly accessing 10,000 records at 3 AM indicates potential insider threat or compromised account." },
          { heading: "Machine Learning in Detection", content: "Modern security tools use machine learning to identify patterns and anomalies at scale. ML excels at finding subtle indicators humans might miss, adapting to evolving threats, and handling massive data volumes. However, ML requires training data, can have false positives, and attackers increasingly work to evade ML detection.", keyPoints: ["ML detects patterns invisible to signature-based tools", "Requires clean training data and tuning", "Reduces but doesn't eliminate false positives", "Combine ML with human expertise", "Attackers study and evade ML systems"] }
        ],
        reminders: ["All users are different - personalized baselines work best", "Anomalies need investigation, not automatic blocking"],
        practiceTask: "Document your own typical work patterns: when you log in, what systems you access, data volumes you work with. This is your personal baseline."
      },
      {
        title: "Indicators of Compromise (IoCs)",
        objectives: ["Understand IoC types", "Hunt for IoCs proactively", "Share threat intelligence"],
        sections: [
          { heading: "Types of IoCs", content: "File-based IoCs include file hashes, malicious file names, and suspicious file paths. Network IoCs encompass malicious IPs, domains, URLs, and unusual ports. Registry IoCs involve modified registry keys. Behavioral IoCs include unusual process relationships, suspicious command-line arguments, and abnormal file operations.", example: "After a malware infection is contained, the incident response team extracts IoCs: the malware's SHA-256 hash, command and control IP addresses, and registry keys it modified. These IoCs are searched across the environment to find other infections." },
          { heading: "Threat Intelligence Feeds", content: "Organizations share IoCs through threat intelligence feeds. These feeds provide up-to-date indicators of current attack campaigns. Integrating feeds into security tools enables proactive blocking and detection. Commercial, open-source, and community feeds each have different strengths and coverage.", keyPoints: ["IoCs enable proactive threat hunting", "Share IoCs to help the community", "Integrate threat intelligence into security stack", "IoCs have shelf life - they become less relevant over time", "Context matters - understand the threat behind the IoC"] }
        ],
        reminders: ["IoCs from one incident can prevent the next", "Threat intelligence is most effective when shared"],
        practiceTask: "Explore an open threat intelligence feed like AlienVault OTX. Review recent indicators and understand what threats they represent."
      },
      {
        title: "Endpoint Detection and Response (EDR)",
        objectives: ["Understand EDR capabilities", "Respond to endpoint threats", "Investigate with EDR tools"],
        sections: [
          { heading: "What is EDR?", content: "EDR tools continuously monitor endpoints (workstations, servers, mobile devices) for suspicious activities. They record detailed telemetry, detect malicious behaviors, contain threats automatically, and enable investigation. EDR provides visibility that traditional antivirus lacks, detecting sophisticated attacks through behavior rather than signatures.", example: "An attacker gains access through a phishing email. EDR detects: unusual PowerShell execution, attempted credential dumping, connection to known-bad IP, and file encryption behavior. EDR automatically isolates the endpoint and alerts the security team." },
          { heading: "EDR vs Traditional Antivirus", content: "Antivirus relies on signatures of known malware - fast but limited to recognized threats. EDR monitors behaviors and can catch unknown threats. Antivirus typically can't investigate or provide forensic data. EDR maintains detailed logs enabling investigation and response. Modern security uses both: antivirus for known threats, EDR for advanced threats.", keyPoints: ["Antivirus: Signature-based, fast, limited to known threats", "EDR: Behavior-based, comprehensive, detects novel attacks", "EDR provides investigation capabilities", "Both have roles in defense-in-depth", "EDR requires skilled analysts to interpret alerts"] }
        ],
        reminders: ["EDR is a tool, not a complete solution", "EDR effectiveness depends on proper configuration and skilled operators"],
        practiceTask: "If your organization uses EDR, request a demonstration or tour of its capabilities. If not, research EDR solutions to understand their features."
      },
      {
        title: "Threat Hunting Methodologies",
        objectives: ["Understand proactive threat hunting", "Use hunting hypotheses", "Document hunting findings"],
        sections: [
          { heading: "What is Threat Hunting?", content: "Threat hunting is proactive searching for threats that evaded automated defenses. Rather than waiting for alerts, hunters use hypotheses, intelligence, and analysis to find hidden adversaries. Hunting assumes breach - someone might already be inside. Hunters look for subtle indicators of compromise, abnormal behaviors, and signs of persistence.", example: "A hunter hypothesizes attackers might use PowerShell for lateral movement. They analyze all PowerShell executions, filter normal administrative usage, and discover suspicious encoded commands originating from a compromised service account." },
          { heading: "Hunting Methodologies", content: "Intelligence-driven hunting uses threat intelligence to search for specific TTPs. Hypothesis-based hunting tests theories about how attackers might operate. Baseline deviation hunting looks for anomalies from established norms. Indicator-based hunting searches for known IoCs. Each methodology finds different types of threats.", keyPoints: ["Hunting is proactive, not reactive", "Requires deep knowledge of your environment", "Hunters need tools, access, and training", "Document all hunts and findings", "Failed hunts still improve security posture", "Share findings to improve detections"] }
        ],
        reminders: ["Hunting assumes attackers might already be present", "Documenting methodology is as important as findings"],
        practiceTask: "Develop a simple hunting hypothesis: 'Are users accessing unusual file shares?' Identify what data you'd need and how you'd analyze it."
      },
      {
        title: "Incident Response and Forensics",
        objectives: ["Follow incident response procedures", "Preserve forensic evidence", "Learn from incidents"],
        sections: [
          { heading: "Incident Response Phases", content: "Preparation establishes IR capabilities, tools, and procedures. Identification detects and confirms incidents. Containment limits damage and spread. Eradication removes threats completely. Recovery restores normal operations. Lessons learned improves future response. Each phase has specific objectives and activities.", example: "Ransomware incident: Identify infected systems, contain by isolating from network, eradicate malware, recover from backups, investigate root cause, implement lessons learned to prevent recurrence." },
          { heading: "Forensics Best Practices", content: "Preserve evidence before analysis - work on copies, not originals. Document everything with chain of custody. Capture volatile data (memory, network connections) before powering off. Use forensically sound tools. Analyze systematically. Present findings clearly. Evidence might be needed for legal proceedings.", keyPoints: ["Preserve evidence first - never analyze originals", "Document chain of custody", "Capture volatile data immediately", "Use forensically sound methods", "Timeline events accurately", "Report findings clearly and completely"] }
        ],
        reminders: ["Incident response is a team effort", "Learning from incidents prevents future ones"],
        practiceTask: "Develop a personal incident response plan: who to contact, what not to do (like powering off), and how to preserve evidence. Test your knowledge."
      },
      {
        title: "Threat Intelligence and Information Sharing",
        objectives: ["Leverage threat intelligence", "Participate in information sharing", "Apply intelligence operationally"],
        sections: [
          { heading: "Types of Threat Intelligence", content: "Strategic intelligence informs business decisions and risk management. Tactical intelligence provides TTPs of threat actors for defenders. Operational intelligence offers details about ongoing campaigns and attacks. Technical intelligence provides IoCs for detection. Each level serves different audiences and purposes.", example: "Strategic: 'Healthcare sector targeted 300% more this year.' Tactical: 'Threat group X uses these specific tools and techniques.' Operational: 'Active ransomware campaign using this vulnerability.' Technical: 'Block these IoCs.'" },
          { heading: "Information Sharing Communities", content: "ISACs (Information Sharing and Analysis Centers) serve specific sectors. ISAOs share threat information among organizations. Government agencies like CISA provide feeds and alerts. Commercial providers aggregate and enrich threat data. Participating in communities provides early warning of threats.", keyPoints: ["Different intelligence types serve different needs", "Share what you learn to help others", "Participate in relevant ISACs/ISAOs", "Threat intelligence is actionable information", "Context and analysis matter more than raw data", "Integrate intelligence into security operations"] }
        ],
        reminders: ["Threat intelligence should drive action", "Sharing benefits the entire community"],
        practiceTask: "Identify which ISAC or information sharing community is relevant to your sector. Explore their resources and consider joining."
      },
      {
        title: "Continuous Improvement and Metrics",
        objectives: ["Measure security effectiveness", "Improve detection capabilities", "Learn from adversaries"],
        sections: [
          { heading: "Security Metrics That Matter", content: "Mean time to detect (MTTD) and mean time to respond (MTTR) measure efficiency. Detection coverage shows what threats you can identify. False positive rates indicate alert quality. Incident recurrence shows if lessons are learned. Metrics should drive improvement, not create gaming.", example: "Organization reduces MTTD from 200 days to 20 days through improved logging, threat hunting, and EDR deployment. This metric shows meaningful security improvement." },
          { heading: "Purple Teaming", content: "Purple team exercises combine red team (attackers) and blue team (defenders) to improve detections. Red team executes realistic attacks. Blue team attempts detection and response. Teams collaborate to identify gaps and improve capabilities. This creates a feedback loop of continuous improvement.", keyPoints: ["Metrics should drive improvements", "Purple teaming builds defensive capabilities", "Learn from every incident and exercise", "Test detections regularly", "Adversaries constantly evolve - so must defenses", "Share lessons learned across teams"] }
        ],
        reminders: ["Perfect security is impossible - continuous improvement is the goal", "Every detection gap found in testing is one less for real attackers"],
        practiceTask: "If you were measuring your organization's security, what 3 metrics would you track? Why those metrics? How would you improve them?"
      }
    ]
  };

  const moduleLessons = lessons[moduleTitle];
  if (moduleLessons && moduleLessons[lessonNumber - 1]) {
    return moduleLessons[lessonNumber - 1];
  }

  return {
    title: `Lesson ${lessonNumber}: Core Concepts`,
    objectives: ["Understand fundamental principles", "Apply knowledge to real scenarios", "Practice key skills"],
    sections: [
      { heading: "Overview", content: `This lesson covers essential topics in ${moduleTitle}. You'll learn practical skills and theoretical knowledge.`, keyPoints: ["Core concepts and terminology", "Best practices", "Common pitfalls to avoid"] }
    ],
    reminders: ["Review previous lessons if needed", "Practice makes perfect"],
    practiceTask: "Apply what you learned to your own environment."
  };
};

const ModulePage = () => {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const [module, setModule] = useState<Module | null>(null);
  const [progress, setProgress] = useState<UserModuleProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentLesson, setCurrentLesson] = useState(1);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    loadModuleData();
  }, [moduleId]);

  const loadModuleData = async () => {
    try {
      // Fetch module details
      const { data: moduleData, error: moduleError } = await supabase
        .from('modules')
        .select('*')
        .eq('id', moduleId)
        .single();

      if (moduleError) throw moduleError;
      setModule(moduleData);

      // Fetch user progress
      const userSession = await getUserSession();
      const { data: progressData } = await supabase
        .from('user_module_progress')
        .select('*')
        .eq('module_id', moduleId)
        .eq('user_id', userSession.id)
        .single();

      if (progressData) {
        setProgress(progressData);
        setCurrentLesson(progressData.completed_lessons + 1);
      }
    } catch (error) {
      console.error('Error loading module:', error);
      toast.error('Failed to load module');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteLesson = async () => {
    if (!module) return;

    const newCompletedLessons = currentLesson;
    const newProgress = Math.round((newCompletedLessons / module.total_lessons) * 100);
    const isCompleted = newCompletedLessons === module.total_lessons;

    try {
      const userSession = await getUserSession();
      
      await updateModuleProgress(module.id, {
        completed_lessons: newCompletedLessons,
        progress: newProgress,
        status: isCompleted ? 'completed' : 'in_progress'
      });

      if (isCompleted) {
        const pointsEarned = 50;
        await updateSession({
          total_points: userSession.total_points + pointsEarned,
          current_streak: userSession.current_streak + 1
        });

        setShowConfetti(true);
        toast.success(`Module completed! +${pointsEarned} points earned!`);
        
        setTimeout(() => {
          navigate('/learn');
        }, 3000);
      } else {
        setCurrentLesson(currentLesson + 1);
        setProgress({
          completed_lessons: newCompletedLessons,
          progress: newProgress,
          status: 'in_progress'
        });
        toast.success('Lesson completed!');
      }
    } catch (error) {
      console.error('Error updating progress:', error);
      toast.error('Failed to update progress');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!module) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold mb-4">Module Not Found</h2>
        <Button variant="cyber" onClick={() => navigate('/learn')}>
          Back to Learning Modules
        </Button>
      </div>
    );
  }

  const progressPercentage = progress?.progress || 0;
  const completedLessons = progress?.completed_lessons || 0;

  const renderLessonContent = () => {
    const lessonTopics = getLessonTopics(module.title, currentLesson);
    
    return (
      <div className="prose prose-invert max-w-none">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-2xl font-bold">{lessonTopics.title}</h3>
          <Button
            variant="cyber"
            size="sm"
            onClick={() => navigate(`/module/${moduleId}/lesson/${currentLesson}`)}
            className="flex items-center gap-2"
          >
            <BookOpen className="h-4 w-4" />
            Read Full Lesson
          </Button>
        </div>
        
        <div className="bg-primary/10 border border-primary/20 p-4 rounded-lg mb-6">
          <p className="text-lg font-semibold mb-2">🎯 Learning Objectives:</p>
          <ul className="space-y-1 ml-4">
            {lessonTopics.objectives.map((obj, i) => (
              <li key={i}>{obj}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-6">
          {lessonTopics.sections.map((section, idx) => (
            <div key={idx} className="bg-muted/30 p-5 rounded-lg">
              <h4 className="text-xl font-semibold mb-3">{section.heading}</h4>
              <p className="mb-4 leading-relaxed">{section.content}</p>
              
              {section.example && (
                <div className="bg-background/50 p-4 rounded border border-primary/20 mt-3">
                  <p className="text-sm font-semibold text-primary mb-2">💡 Example:</p>
                  <p className="text-sm">{section.example}</p>
                </div>
              )}
              
              {section.keyPoints && (
                <div className="mt-4">
                  <p className="font-semibold mb-2">Key Points:</p>
                  <ul className="space-y-1 ml-4 text-sm">
                    {section.keyPoints.map((point, i) => (
                      <li key={i}>{point}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded-lg mt-6">
          <p className="font-semibold text-yellow-500 mb-2">⚠️ Important Reminders:</p>
          <ul className="space-y-1 ml-4 text-sm">
            {lessonTopics.reminders.map((reminder, i) => (
              <li key={i}>{reminder}</li>
            ))}
          </ul>
        </div>

        {lessonTopics.practiceTask && (
          <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-lg mt-6">
            <p className="font-semibold text-green-500 mb-2">🔨 Practice Task:</p>
            <p className="text-sm">{lessonTopics.practiceTask}</p>
          </div>
        )}

        <div className="mt-6 p-4 bg-accent/10 rounded-lg border border-accent/30">
          <p className="text-sm text-muted-foreground text-center">
            💡 <strong>Want the complete detailed lesson?</strong> Click "Read Full Lesson" above for in-depth explanations, real-world examples, scenarios, and hands-on exercises.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <ConfettiEffect trigger={showConfetti} />
      
      <div className="max-w-4xl mx-auto">
        <Button 
          variant="cyber" 
          onClick={() => navigate('/learn')}
          className="mb-6"
        >
          Back to Modules
        </Button>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl mb-2">{module.title}</CardTitle>
                <CardDescription className="text-base">{module.description}</CardDescription>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-semibold ${getDifficultyColor(module.difficulty)}`}>
                {module.difficulty}
              </div>
            </div>
            
            <div className="flex gap-4 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {module.estimated_time}
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                {module.total_lessons} Lessons
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Progress</span>
                  <span>{completedLessons} / {module.total_lessons} lessons</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Lesson {currentLesson} of {module.total_lessons}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {renderLessonContent()}

            <div className="flex justify-between items-center pt-6 border-t">
              <Button
                variant="cyber"
                disabled={currentLesson === 1}
                onClick={() => setCurrentLesson(currentLesson - 1)}
              >
                Previous Lesson
              </Button>
              
              <Button
                onClick={handleCompleteLesson}
                className="gap-2"
              >
                {currentLesson === module.total_lessons ? (
                  <>
                    <Award className="h-4 w-4" />
                    Complete Module
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Complete Lesson
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ModulePage;

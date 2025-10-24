import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, 
  ArrowRight, 
  BookOpen, 
  CheckCircle2, 
  Lightbulb, 
  AlertTriangle,
  Target,
  ClipboardCheck,
  Brain,
  Trophy,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface LessonContent {
  title: string;
  objectives: string[];
  introduction: string;
  sections: {
    heading: string;
    content: string;
    example?: string;
    keyPoints?: string[];
  }[];
  commonMistakes?: string[];
  scenario?: {
    title: string;
    description: string;
    questions: string[];
  };
  practicalTask: {
    title: string;
    instructions: string[];
    tips: string[];
  };
  summary: string[];
  reminders: string[];
}

const getLessonContent = (moduleTitle: string, lessonNumber: number): LessonContent | null => {
  // Phishing Defense Fundamentals - Complete Module
  if (moduleTitle === "Phishing Defense Fundamentals") {
    if (lessonNumber === 1) {
      return {
        title: "Understanding Phishing Attacks",
        objectives: [
          "Define phishing and identify its various forms",
          "Recognize the psychological tactics attackers use",
          "Understand the real-world impact of phishing",
          "Identify common phishing indicators in emails and websites"
        ],
        introduction: `Phishing is one of the oldest and most effective cyberattacks, responsible for over 90% of successful data breaches worldwide. In 2023 alone, phishing attacks cost individuals and organizations over $10.3 billion globally. Despite decades of awareness campaigns, phishing continues to evolve and trick even tech-savvy individuals. Why? Because phishing exploits human psychology rather than technical vulnerabilities.

Every day, approximately 3.4 billion phishing emails are sent worldwide. That's roughly 1% of all emails. The average person receives about 14 phishing emails per month. Even major corporations with sophisticated security systems fall victim—in 2023, MGM Resorts lost $100 million in a single vishing (voice phishing) attack that started with a 10-minute phone call.

In this lesson, you'll learn what phishing really is, why it works so well, and how to recognize it before you become a victim. Understanding phishing isn't just about protecting yourself—it's about protecting your organization, your family, and anyone whose information you handle.`,
        sections: [
          {
            heading: "What is Phishing?",
            content: `Phishing is a cybercrime where attackers impersonate legitimate organizations, individuals, or services to deceive victims into revealing sensitive information. The term "phishing" is a play on "fishing"—attackers cast out bait (fake emails, messages, or websites) hoping someone will bite.

The goal is always the same: steal credentials, financial information, personal data, or trick you into downloading malware. What makes phishing particularly dangerous is that it doesn't require sophisticated hacking skills. Instead, it exploits trust, urgency, and fear—emotional triggers that bypass rational thinking.

Think of phishing like a con artist in a digital disguise. Just as a con artist might dress as a police officer or bank employee to gain your trust, phishers create convincing digital disguises using fake logos, copied website designs, and professional-sounding language.

Phishing attacks typically arrive through email, but they've expanded to:
• Text messages (smishing)
• Voice calls (vishing) 
• Social media messages
• QR codes (quishing)
• Instant messaging platforms
• Gaming platforms
• Job recruitment sites

The common thread is deception: making something malicious appear trustworthy.`,
            example: `**Real Example: The Google Docs Phishing Attack (2017)**

Over 1 million Gmail users received an email that appeared to be from a colleague or friend:

"[Friend's Name] has shared a document with you on Google Docs."

The email looked exactly like legitimate Google Docs sharing notifications because it:
• Used Google's actual servers
• Displayed the real Google logo
• Came from addresses of people you knew (whose accounts were compromised)
• Contained Google's standard email formatting

When users clicked "Open in Docs," they were sent to a real Google login page—but the application requesting access was fake. It was named "Google Docs" but was actually created by the attackers.

Granting access gave attackers control to:
• Read all your emails
• Access your contacts
• Send phishing emails from your account
• Access Google Drive files

Google stopped the attack within one hour, but it had already spread virally through trusted networks. The attack was so effective because it exploited trust in three ways: the sender (your friend), the service (Google), and the action (document sharing).`,
            keyPoints: [
              "Phishing targets human psychology, not technology",
              "Attackers impersonate trusted sources to steal information",
              "Emotional triggers (fear, urgency, greed) bypass logical thinking",
              "Modern phishing extends beyond email to all communication channels",
              "Even tech companies and sophisticated users fall victim"
            ]
          },
          {
            heading: "Types of Phishing Attacks",
            content: `Not all phishing attacks are created equal. Understanding the different types helps you recognize them across various contexts:

**1. Email Phishing (Mass Campaigns)**
The most common type, where attackers send generic messages to thousands or millions of people simultaneously. These cast a wide net, hoping a small percentage will fall for the scam. They often impersonate popular services like Amazon, PayPal, Microsoft, or Netflix.

Success rate: Even with only a 0.1% success rate, sending 1 million emails results in 1,000 victims.

**2. Spear Phishing (Targeted Attacks)**
Unlike mass campaigns, spear phishing targets specific individuals or organizations. Attackers research their victims using social media, company websites, LinkedIn profiles, and public records to craft personalized, convincing messages. 

These attacks might reference your recent purchases, your job title, your colleagues' names, or current projects you're working on. Success rates for spear phishing can exceed 50% because the messages appear highly legitimate and relevant.

**3. Whaling (Executive Targeting)**
A specialized form of spear phishing that targets high-value individuals—CEOs, CFOs, executives, or others with access to sensitive information or financial authority. These attacks often involve fake legal subpoenas, executive requests, urgent merger/acquisition communications, or tax documents.

The financial impact is enormous: The average whaling attack costs companies $1.6 million.

**4. Smishing (SMS Phishing)**
Phishing via text message. Common examples include:
• Fake package delivery notifications ("Your USPS package is waiting")
• Bank alerts ("Suspicious activity on your account")  
• "You've won a prize!" messages
• COVID-19 contact tracing scams
• Appointment reminders with malicious links

Mobile users are often less cautious than when checking email, making smishing particularly effective. Plus, text messages have higher open rates (98%) compared to emails (20%).

**5. Vishing (Voice Phishing)**
Phone-based phishing where attackers call pretending to be from:
• Technical support (Microsoft, Apple)
• Government agencies (IRS, Social Security Administration)
• Financial institutions (your bank)
• Law enforcement

They use caller ID spoofing to make the call appear legitimate. Voice creates urgency and pressure that's harder to resist than text.

**6. Clone Phishing**
Attackers create nearly identical copies of legitimate emails you've previously received, replacing links or attachments with malicious ones. Since the email looks exactly like one you've seen before, you're more likely to trust it.

**7. Angler Phishing**
Attackers create fake customer service accounts on social media platforms. When you complain about a company on Twitter/X, the fake account responds offering to help, then asks you to DM personal information or click a malicious link.

**8. Search Engine Phishing**
Attackers create fake websites that appear in search results for popular topics like "IRS tax forms" or "student loan forgiveness." These sites look legitimate but steal information or install malware.`,
            example: `**Real Spear Phishing: The Target Data Breach (2013)**

Target Corporation suffered one of the largest retail data breaches in history, exposing 40 million credit card numbers and 70 million customer records. It all started with a spear phishing email.

The Attack Sequence:
1. Attackers researched Target's vendors and identified Fazio Mechanical Services, a small HVAC company
2. They sent a spear phishing email to Fazio employees with a malicious attachment
3. One employee opened it, installing malware that stole Fazio's network credentials
4. Attackers used these credentials to access Target's vendor portal
5. From there, they moved laterally into Target's payment systems
6. They installed card-skimming malware on point-of-sale terminals

Total Impact:
• $292 million in direct costs
• CEO resignation
• CIO resignation  
• Years of legal settlements
• Massive reputation damage
• Ongoing customer distrust

One employee at a small vendor clicking one phishing email led to hundreds of millions in losses. This demonstrates why cybersecurity is everyone's responsibility, regardless of your role or company size.`,
            keyPoints: [
              "Mass phishing: Generic, high-volume attacks with low success rates",
              "Spear phishing: Researched, targeted, personalized with high success rates",
              "Whaling: Targets executives and high-value individuals for maximum impact",
              "Smishing/Vishing: Mobile and phone-based social engineering",
              "Clone phishing: Copies legitimate emails with malicious modifications",
              "Attack sophistication varies, but all exploit human trust"
            ]
          },
          {
            heading: "The Psychology Behind Phishing",
            content: `Phishing works because of fundamental aspects of human psychology. Attackers understand these cognitive biases and design messages specifically to exploit them:

**1. Urgency and Scarcity**
"Your account will be closed in 24 hours!" or "Limited time offer—only 3 spots remaining!" create time pressure that forces hasty decisions without careful thought. 

Psychological mechanism: When people feel rushed, the prefrontal cortex (logical thinking) is suppressed while the amygdala (emotional response) takes over. You literally can't think clearly under time pressure.

Real example: "Your Netflix subscription will end in 2 hours if you don't update payment information."

**2. Authority**
Messages appearing to come from bosses, government agencies, law enforcement, or major corporations trigger compliance. We're conditioned from childhood to obey authority figures, especially when they use commanding language.

The Milgram Experiment (1963) proved people will do things they know are wrong when instructed by authority figures. Phishers exploit this ruthlessly.

Real example: "This is the IRS. You owe $5,000 in back taxes. Pay immediately or face arrest."

**3. Fear**
Threats about account closures, legal action, security breaches, or financial loss trigger the fight-or-flight response. In this state, the rational part of your brain takes a backseat to emotional reaction.

Fear is particularly effective because avoiding loss is a stronger motivator than gaining something of equal value (loss aversion).

Real example: "Your email account was hacked. Click here immediately to secure it before data is deleted."

**4. Curiosity**
"Click here to see who viewed your profile" or "Mysterious package waiting for you" exploits our natural curiosity. The Zeigarnik Effect shows humans have a strong need to complete incomplete information.

We want to know what we're missing, even if it means taking risks. Attackers create information gaps that you feel compelled to fill.

Real example: "Someone sent you a private message. Click to read."

**5. Greed**  
"You've won the lottery!" or "Claim your $500 Amazon gift card!" appeals to our desire for free money or rewards. If something seems too good to be true, it probably is—but greed makes us rationalize.

The "winner's bias" makes people believe they're lucky enough to actually win unexpected prizes.

Real example: "Congratulations! You've been selected for a $750 PayPal refund."

**6. Trust and Familiarity**
Attackers abuse logos, sender names, and email addresses that look like companies you trust. Your brain uses mental shortcuts (heuristics) to make quick decisions. Seeing a familiar logo triggers "safe" without closer inspection.

The mere exposure effect means we trust things that look familiar, even if we can't identify why they're familiar.

**7. Social Proof**
"Join 10,000 others who claimed this offer" or "Your colleague Jane Smith shared this with you" leverages our tendency to follow what others are doing.

We assume if many people are doing something, it must be safe or correct.

**8. Reciprocity**
Free gift offers or "You've been selected" messages trigger the reciprocity principle—when someone gives you something, you feel obligated to give something back.

Attackers offer fake gifts expecting you to "reciprocate" with your information.`,
            example: `**Psychology in Action: The CEO Fraud Email**

An accountant receives this email at 4:45 PM on Friday:

"Sarah,

I'm in an urgent acquisition meeting with our attorneys. We need to wire $89,000 to secure the Palmer Industries deal before their bank closes at 5 PM EST today. This came together unexpectedly.

Wire to:
Account: 8372647382
Routing: 021000021  
Beneficiary: Palmer Holdings LLC

This is confidential until we announce next week. Please handle immediately and confirm once sent. I'm in meetings all afternoon so email only—don't call.

Thanks for your responsiveness on this.

Robert Chen
CEO"

Psychological Triggers Used:
✓ Authority: CEO directive (obedience)
✓ Urgency: One-hour deadline (rushed thinking)
✓ Scarcity: Deal opportunity might be lost (fear of missing out)
✓ Secrecy: Don't discuss with others (prevents verification)
✓ Flattery: "Thanks for your responsiveness" (reciprocity—want to maintain positive relationship)
✓ Timing: Friday afternoon (people want to finish tasks before weekend)
✓ Social proof: "Meeting with lawyers" (if professionals are involved, must be legitimate)

An employee wanting to impress the CEO, help the company, and finish before the weekend might bypass normal financial controls. The attacker knows that if someone stops to think or verify, the scam fails—so they create conditions that discourage thinking.

In reality: The CEO's email was spoofed, no acquisition exists, and the money goes directly to criminals. By the time it's discovered Monday morning, the funds are untraceable.`,
            keyPoints: [
              "Phishing exploits emotions: fear, urgency, greed, curiosity",
              "Authority figures trigger automatic compliance (Milgram principle)",
              "Time pressure prevents rational analysis (amygdala hijack)",
              "Familiar branding creates false sense of security (mental shortcuts)",
              "Isolation tactics prevent victims from seeking verification",
              "Multiple psychological triggers in one message increase effectiveness",
              "Understanding these tactics makes you resistant to manipulation"
            ]
          },
          {
            heading: "Real-World Impact of Phishing",
            content: `The consequences of successful phishing attacks extend far beyond individual victims. Understanding the real costs emphasizes why this skill is critical:

**Financial Losses**
• The FBI's Internet Crime Complaint Center reports that business email compromise (BEC) scams cost businesses over $2.9 billion in 2023 alone
• Individual victims lose an average of $4,800 per incident
• Recovery rate for stolen funds is less than 10%
• Global phishing damages exceeded $10.3 billion in 2023
• By 2025, cybercrime (largely phishing-initiated) is predicted to cost $10.5 trillion annually

**Data Breaches**
• Over 90% of successful data breaches start with phishing
• The average cost of a data breach in 2023 was $4.45 million
• 83% of organizations experienced more than one data breach in 2023
• Healthcare breaches (often from phishing) expose millions of patient records
• Stolen credentials are sold on dark web markets for $1-$500 per account

**Identity Theft**
• Phishing is the #1 entry point for identity theft
• Recovery from identity theft takes an average of 100-200 hours
• Victims spend an average of $1,400 in out-of-pocket costs
• Emotional toll includes stress, anxiety, and loss of trust
• Medical identity theft can result in incorrect medical records that endanger your health

**Ransomware Deployment**
• 54% of ransomware attacks begin with phishing emails
• Average ransomware payment in 2023: $1.54 million  
• Average downtime: 21 days
• Only 65% of data is recovered even after paying ransom
• Healthcare organizations, schools, and municipalities are prime targets

**Reputation Damage**
• Customer trust takes years to rebuild after a breach
• Stock prices drop an average of 7.5% after data breach announcements
• 60% of small businesses close within 6 months of a major cyber attack
• Brand value can decrease by billions
• Legal and regulatory fines can exceed breach costs

**Operational Disruption**
• Systems must be taken offline for investigation and remediation
• Productivity losses during recovery average $600,000
• Regulatory notifications and compliance requirements
• Legal costs for lawsuits and settlements
• Increased insurance premiums`,
            example: `**Case Study: The Twitter Hack (July 2020)**

In July 2020, Twitter experienced one of the most visible phishing attacks in social media history.

The Attack:
• Attackers used phone-based spear phishing (vishing) targeting Twitter employees
• Posed as IT department helping with VPN access issues
• Convinced employees to visit a fake internal website
• Employees entered credentials, giving attackers access to Twitter's admin tools
• Attackers compromised 130 high-profile accounts including Barack Obama, Elon Musk, Bill Gates, Apple, and Uber

The Scam:
• Posted cryptocurrency scam from verified accounts: "Send Bitcoin to this address and I'll double it"
• Generated $121,000 in Bitcoin (though the damage value was far higher)

Impact:
• Immediate: Platform credibility destroyed
• $1.3 billion temporary stock value loss
• SEC investigation launched
• Congressional hearings required
• Complete security overhaul mandated
• Trust erosion in verification system  
• Exposed vulnerabilities in internal tools
• All employees retrained on security protocols
• Several employees terminated

Long-term consequences:
• Ongoing skepticism about account security
• Advertisers reconsidered platform investment
• Regulatory scrutiny increased
• Security infrastructure costs multiplied

Root cause: Three employees fell for convincing phone calls. The phishers didn't hack any systems—they simply convinced humans to give them access.

Key lesson: No matter how sophisticated your technical security, humans remain the weakest link. One successful phishing attack can compromise an entire platform affecting millions of users.`,
            keyPoints: [
              "Phishing causes billions in annual losses globally",
              "90% of data breaches start with phishing—it's the primary entry point",
              "Impacts include financial loss, identity theft, ransomware, and reputation damage",
              "Small businesses are disproportionately affected—60% close after major attacks",
              "Recovery is expensive, time-consuming, and often incomplete",
              "Everyone in an organization is responsible for security",
              "Prevention is infinitely cheaper than remediation"
            ]
          },
          {
            heading: "Common Phishing Indicators",
            content: `Learning to recognize phishing attempts is your first line of defense. Develop these analysis habits:

**Sender Analysis (Most Important)**

*Check the actual email address, not just the display name*
• Display name: "Amazon Support" ← Anyone can set this
• Actual address: amazn-support@gmail.com ← This reveals the scam
• Legitimate: account@amazon.com

*Look for domain misspellings*
• paypa1.com (number 1 instead of letter l)
• micros0ft.com (zero instead of O)
• applе.com (Cyrillic character that looks like 'e')
• secure-amazon-login.com (subdomain trick)

*Check reply-to addresses*
• Often different from the sender address
• Hover to reveal before clicking

**Content Red Flags**

*Language and tone*
• Generic greetings: "Dear Customer" instead of your name
• Grammar and spelling errors (though sophisticated phishing has few)
• Awkward phrasing suggesting machine translation
• Overly formal or overly casual tone inconsistent with brand

*Information requests*
• Legitimate companies NEVER ask for passwords via email
• Requests for Social Security numbers, credit cards, or PIN codes
• "Verify your account" demands
• Two-factor authentication codes
• Security questions

Emotional manipulation
• URGENT, IMMEDIATE ACTION REQUIRED
• Account suspended/closed threats
• Legal action warnings
• Prize winnings you didn't enter to receive
• Refunds you didn't request

**Link Analysis (Critical Skill)**

*Hover before clicking*
• Desktop: Hover mouse over link to see destination in browser status bar
• Mobile: Long-press link to preview URL
• Text may say "amazon.com" but link goes to "amaz0n-security.tk"

*URL red flags*
• Misspelled domains
• Suspicious top-level domains (.tk, .ml, .ga often used for scams)
• IP addresses instead of domain names (http://192.168.1.1)
• Shortened URLs (bit.ly, tinyurl) hiding true destination
• Too many subdomains (secure.login.account.verify.paypal.scam.com)

*HTTP vs HTTPS*
• HTTP without 'S' means no encryption (red flag for login pages)
• But HTTPS doesn't guarantee legitimacy—scammers can get SSL certificates too
• Check for padlock icon, but verify domain is correct

**Attachment Red Flags**

*Dangerous file types*
• .exe (executable programs)
• .zip or .rar (compressed files hiding malware)
• .scr (screen savers can contain malware)
• .js (JavaScript files)
• Office documents with macros enabled

*Suspicious contexts*
• Unexpected invoices or receipts
• "Here's that document you requested" (when you didn't)
• Tax forms outside tax season
• Shipping notifications when you didn't order anything

Timing and Context Red Flags

Unexpected communications
• You weren't expecting this email
• Out of character for the sender
• Wrong time zone or business hours
• References to accounts or services you don't use

Too convenient
• Solves a problem you just mentioned publicly
• Arrives right after a data breach announcement
• Perfectly timed to company events

Technical Indicators (Advanced)

Email headers
• SPF, DKIM, DMARC authentication failures
• Mismatched 'From' and 'Return-Path' addresses
• Suspicious mail servers
• Forwarding chains

Embedded images
• Logos that are blurry or low-resolution
• Copied from screenshots instead of official branding
• Tracking pixels (invisible 1x1 images)`,
            keyPoints: [
              "Always verify sender email address, not just display name",
              "Hover over links before clicking to reveal actual destination",
              "Legitimate companies never ask for passwords or sensitive data via email",
              "Urgency and fear are the biggest red flags—slow down and think",
              "Grammar errors indicate mass phishing; perfect grammar doesn't guarantee legitimacy",
              "Trust your instincts—if something feels off, investigate further",
              "When in doubt, contact the company through official channels (not using contact info in the suspicious email)"
            ]
          }
        ],
        commonMistakes: [
          "Assuming familiar branding means the email is legitimate—logos and design are easily copied",
          "Clicking links before hovering to see the actual destination URL",
          "Trusting email 'from' addresses without checking the full sender domain",
          "Believing that sophisticated-looking emails with perfect grammar must be real",
          "Thinking 'it won't happen to me'—everyone is a target regardless of tech skills",
          "Acting on emotional impulses (fear, urgency, excitement) without pausing to verify",
          "Sharing login credentials even when asked by apparent authority figures",
          "Opening attachments from unknown senders or unexpected contexts",
          "Using the contact information provided in suspicious emails to 'verify'—always use official channels",
          "Assuming HTTPS/padlock icon means the website is legitimate (scammers can get SSL certificates)"
        ],
        scenario: {
          title: "The Urgent Wire Transfer",
          description: `You're the finance manager at a mid-sized software company. It's Friday at 4:30 PM, and you're getting ready to leave for the weekend when you receive this email:

From: robert.chen@companyname-corp.com
Subject: URGENT - Wire Transfer Needed Today

"Hi Sarah,

I'm currently in a meeting with our acquisition lawyers in Singapore and we need to complete a confidential wire transfer of $89,000 to secure the Palmer Industries deal before their bank closes at 5 PM EST today. The sellers are nervous and this needs to happen now or we risk losing the opportunity.

Wire details:
Account Number: 8372647382
Routing Number: 021000021
Beneficiary: Palmer Holdings LLC
Reference: Acquisition Deposit

This is highly confidential until we announce the acquisition next week—please do not discuss with anyone else on the team. Please process immediately and confirm once sent. I'm in meetings all afternoon and evening here (different time zone), so email only please. Can't take calls.

I appreciate your responsiveness on this critical matter.

Best regards,
Robert Chen
CEO, CompanyName Corp."

Additional context:
• You've worked at the company for 2 years
• Robert Chen is indeed the CEO
• You normally receive wire transfer approvals through the company's financial system with multiple sign-offs
• It's unusual but not impossible for last-minute deals to happen
• You have the authority to process wire transfers
• The CEO is traveling this week (you saw an all-staff email about it)`,
          questions: [
            "What specific red flags do you notice in this email? List at least 5.",
            "What verification steps should you take before acting, despite the urgency?",
            "How would you respond to this request in a way that doesn't jeopardize a real deal but protects against fraud?",
            "What policies or procedures could prevent this type of attack?",
            "If you processed the transfer and later discovered it was fraud, what would be the immediate steps to take?"
          ]
        },
        practicalTask: {
          title: "Phishing Email Analysis Exercise",
          instructions: [
            "**Exercise 1: Email Audit (15 minutes)**\n   • Review the last 20 emails in your inbox (personal or work)\n   • For each email, identify the sender's actual domain (not just the display name)\n   • Check if any emails contain links—hover over them (don't click!) to see where they actually lead\n   • Note how many emails use urgency, authority, or emotional language",
            
            "**Exercise 2: Domain Verification (10 minutes)**\n   • Create a list of the official domains for your 5 most important services (bank, email provider, shopping sites, etc.)\n   • Visit each site directly (type the URL yourself) and bookmark the official login page\n   • Save this list in a secure location\n   • Next time you get an email from these services, compare the sender domain to your verified list",
            
            "Exercise 3: Email Header Analysis (15 minutes)**\n   • Choose 3 emails: one you trust, one you're suspicious of, one promotional\n   • Learn how to view full email headers in your email client (Google 'how to view email headers in [your email provider]')\n   • Look for SPF, DKIM, and DMARC results (usually shows as 'PASS' or 'FAIL')\n   • Compare the 'From' address with the 'Return-Path' address—they should match for legitimate emails",
            
            "Exercise 4: Link Safety Check (10 minutes)**\n   • Without clicking, hover over all links in 5 recent emails\n   • Write down the displayed text vs. the actual URL destination\n   • Practice identifying mismatches (e.g., text says 'paypal.com' but URL shows 'paypa1-security.com')\n   • Test with known legitimate emails first to see what real links look like",
            
            "Exercise 5: Create a Verification Protocol (10 minutes)\n   • Write down your personal procedure for handling suspicious emails\n   • Include: Who to contact, how to report, verification steps, what never to do\n   • Share it with family members or colleagues\n   • Commit to following it for 30 days until it becomes habit"
          ],
          tips: [
            "Don't click suspicious links during this exercise—observation only",
            "Email headers are usually in settings/options menus (often under 'Show Original' or 'View Source')",
            "Look for authentication results: SPF, DKIM, and DMARC should all show 'PASS' for legitimate business emails",
            "Save your list of official domains in a password manager or secure note app",
            "Practice makes perfect—the more you analyze emails critically, the faster you'll spot phishing",
            "Consider creating a separate 'suspicious' folder instead of deleting questionable emails—you can report them later",
            "Install email security plugins like Bitdefender TrafficLight or MailGuard if available",
            "Enable 2-factor authentication on all important accounts—it protects you even if you accidentally give credentials to phishers"
          ]
        },
        summary: [
          "Phishing exploits human psychology (urgency, authority, fear, greed) rather than technical systems",
          "There are multiple types: mass email phishing, targeted spear phishing, executive whaling, smishing, vishing, and more",
          "Over 90% of data breaches start with phishing—it's the primary attack vector globally",
          "Attackers use emotional manipulation to bypass rational thinking and create pressure to act without verification",
          "Real-world impacts include billions in financial losses, identity theft, ransomware, and organizational disruption",
          "Key indicators: suspicious sender domains, urgent/threatening language, requests for sensitive data, mismatched URLs",
          "Always verify unexpected requests through alternate channels, especially those involving money, credentials, or confidential information",
          "Developing healthy skepticism and verification habits is the best defense—when in doubt, don't click"
        ],
        reminders: [
          "When in doubt, don't click—verify through official channels you find yourself, never through links or contact info in the suspicious message",
        "Legitimate organizations never ask for passwords or sensitive information via email",
        "Urgency is a red flag—take time to think before acting",
        "Trust but verify: even emails from known contacts can be compromised"
      ]
    };
  }
}

  // Lesson not available yet
  return null;
};

const LessonPage = () => {
  const { moduleId, lessonId } = useParams();
  const navigate = useNavigate();
  const [moduleTitle, setModuleTitle] = useState("");
  const lessonNumber = parseInt(lessonId || "1");
  const [lessonContent, setLessonContent] = useState<LessonContent | null>(null);
  const [completedSections, setCompletedSections] = useState<Set<number>>(new Set());
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const loadLesson = async () => {
      // In a real app, fetch module title from database
      const moduleTitles: Record<string, string> = {
        "1": "Phishing Defense Fundamentals",
        "2": "Password Security Mastery",
        "3": "Social Engineering Awareness"
      };
      
      const title = moduleTitles[moduleId || "1"] || "Cybersecurity Module";
      setModuleTitle(title);
      
      // Try to get pre-written content first
      const preWrittenContent = getLessonContent(title, lessonNumber);
      
      if (preWrittenContent) {
        setLessonContent(preWrittenContent);
      } else {
        // Generate content using AI
        setIsGenerating(true);
        try {
          const { data, error } = await supabase.functions.invoke('generate-lesson', {
            body: { moduleTitle: title, lessonNumber }
          });

          if (error) {
            console.error("Error generating lesson:", error);
            toast.error("Failed to generate lesson content. Please try again.");
            return;
          }

          if (data) {
            setLessonContent(data);
          }
        } catch (err) {
          console.error("Error:", err);
          toast.error("Failed to load lesson content");
        } finally {
          setIsGenerating(false);
        }
      }
    };

    loadLesson();
  }, [moduleId, lessonId]);

  const toggleSection = (index: number) => {
    const newCompleted = new Set(completedSections);
    if (newCompleted.has(index)) {
      newCompleted.delete(index);
    } else {
      newCompleted.add(index);
    }
    setCompletedSections(newCompleted);
  };

  const handleComplete = () => {
    toast.success("Lesson completed! Great work!");
    navigate(`/module/${moduleId}`);
  };

  if (isGenerating) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl flex items-center justify-center min-h-[60vh]">
        <Card className="cyber-card w-full">
          <CardContent className="p-12 text-center space-y-4">
            <Loader2 className="h-12 w-12 text-accent animate-spin mx-auto" />
            <h3 className="font-heading text-2xl font-bold">Generating Your Lesson</h3>
            <p className="text-muted-foreground">
              Creating comprehensive educational content with real-world examples...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!lessonContent) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-accent" />
              Lesson Not Available
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Unable to load lesson content. Please try again.
            </p>
            <Button onClick={() => navigate(`/module/${moduleId}`)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Module
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const progress = (completedSections.size / (lessonContent.sections.length + 2)) * 100;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <Button
          variant="ghost"
          onClick={() => navigate(`/module/${moduleId}`)}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to {moduleTitle}
        </Button>

        <div className="flex items-start justify-between mb-4">
          <div>
            <Badge variant="outline" className="mb-2">Lesson {lessonNumber}</Badge>
            <h1 className="font-heading text-4xl font-bold mb-2 bg-gradient-cyber bg-clip-text text-transparent">
              {lessonContent.title}
            </h1>
          </div>
          <BookOpen className="h-12 w-12 text-accent" />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Lesson Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Learning Objectives */}
      <Card className="cyber-card mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-accent" />
            Learning Objectives
          </CardTitle>
          <CardDescription>By the end of this lesson, you will be able to:</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {lessonContent.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Introduction */}
      <Card className="cyber-card mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-warning" />
            Introduction
          </CardTitle>
        </CardHeader>
        <CardContent className="prose prose-slate dark:prose-invert max-w-none">
          {lessonContent.introduction.split('\n\n').map((paragraph, idx) => (
            <p key={idx} className="mb-4 last:mb-0">{paragraph}</p>
          ))}
        </CardContent>
      </Card>

      {/* Content Sections */}
      {lessonContent.sections.map((section, sectionIdx) => (
        <Card key={sectionIdx} className="cyber-card mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-accent" />
                {section.heading}
              </CardTitle>
              <Button
                variant={completedSections.has(sectionIdx) ? "default" : "outline"}
                size="sm"
                onClick={() => toggleSection(sectionIdx)}
              >
                {completedSections.has(sectionIdx) ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Completed
                  </>
                ) : (
                  "Mark as Read"
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="prose prose-slate dark:prose-invert max-w-none">
              {section.content.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className="mb-4">{paragraph}</p>
              ))}
            </div>

            {section.example && (
              <div className="bg-accent/10 border-l-4 border-accent p-4 rounded-r-lg">
                <p className="font-semibold text-accent mb-2">💡 Real-World Example:</p>
                <div className="prose prose-slate dark:prose-invert max-w-none">
                  {section.example.split('\n\n').map((paragraph, idx) => (
                    <p key={idx} className="mb-2 last:mb-0">{paragraph}</p>
                  ))}
                </div>
              </div>
            )}

            {section.keyPoints && section.keyPoints.length > 0 && (
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="font-semibold mb-3">🔑 Key Points:</p>
                <ul className="space-y-2">
                  {section.keyPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-accent mt-1">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Common Mistakes */}
      {lessonContent.commonMistakes && lessonContent.commonMistakes.length > 0 && (
        <Card className="cyber-card mb-6 border-warning/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="h-5 w-5" />
              Common Mistakes to Avoid
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {lessonContent.commonMistakes.map((mistake, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-warning mt-1">⚠️</span>
                  <span>{mistake}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Scenario */}
      {lessonContent.scenario && (
        <Card className="cyber-card mb-6 border-accent/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-accent" />
              {lessonContent.scenario.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/30 p-4 rounded-lg border border-muted">
              <div className="prose prose-slate dark:prose-invert max-w-none">
                {lessonContent.scenario.description.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="mb-2 last:mb-0 whitespace-pre-line">{paragraph}</p>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <p className="font-semibold mb-3">Think about these questions:</p>
              <ol className="space-y-3 list-decimal list-inside">
                {lessonContent.scenario.questions.map((question, idx) => (
                  <li key={idx} className="pl-2">{question}</li>
                ))}
              </ol>
              <p className="text-sm text-muted-foreground mt-4 italic">
                Take time to think through each question. There are no right or wrong answers—the goal is critical thinking.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Practical Task */}
      <Card className="cyber-card mb-6 border-success/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-success">
            <Trophy className="h-5 w-5" />
            {lessonContent.practicalTask.title}
          </CardTitle>
          <CardDescription>
            Apply what you've learned with this hands-on exercise
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="font-semibold mb-3">Instructions:</p>
            <ol className="space-y-2 list-decimal list-inside">
              {lessonContent.practicalTask.instructions.map((instruction, idx) => (
                <li key={idx} className="pl-2">{instruction}</li>
              ))}
            </ol>
          </div>

          <Separator />

          <div>
            <p className="font-semibold mb-3">💡 Helpful Tips:</p>
            <ul className="space-y-2">
              {lessonContent.practicalTask.tips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-accent">→</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="cyber-card mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-success" />
            Lesson Summary
          </CardTitle>
          <CardDescription>Key takeaways from this lesson</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {lessonContent.summary.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Reminders */}
      <Card className="cyber-card mb-8 bg-accent/5">
        <CardContent className="pt-6">
          <p className="font-semibold mb-3">🎯 Remember:</p>
          <ul className="space-y-2">
            {lessonContent.reminders.map((reminder, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm">
                <span className="text-accent">•</span>
                <span>{reminder}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={() => navigate(`/module/${moduleId}`)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Module
        </Button>

        <Button
          onClick={handleComplete}
          variant="cyber"
          className="min-w-[200px]"
        >
          Complete Lesson
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};

export default LessonPage;

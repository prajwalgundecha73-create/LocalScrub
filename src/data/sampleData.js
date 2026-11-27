/**
 * LocalScrub Realistic Synthetic Datasets
 * Designed for hackathon testing and live demonstration of:
 * 1. All 6 PII categories (Email, Phone, IPv4, PAN, Aadhaar, Credit Card)
 * 2. Duplicate entities (proves Consistent Pseudonymization)
 * 3. Fake 16-digit non-Luhn order references (proves Luhn false-positive immunity)
 */

export const SAMPLES = [
  {
    id: 'incident_log',
    title: 'FinTech Incident & Support Log (Recommended)',
    description: 'Realistic multi-line server dump with all 6 PII types, duplicate entities, and non-Luhn order IDs.',
    content: `[2026-11-27T08:14:02.194Z] [SEC-OPS-GATEWAY] [INFO] Connection established from origin IP 192.168.1.108 via internal proxy 10.240.12.89.
[2026-11-27T08:14:03.012Z] [AUTH-SERVICE] User authenticated: arjun.mehta@fintechglobal.in (Session UID: SES-994182).
[2026-11-27T08:14:05.441Z] [KYC-WORKFLOW] Customer identity verification initiated:
  - Full Name: Arjun S. Mehta
  - Primary Contact: +91 98765 43210
  - Verified Email: arjun.mehta@fintechglobal.in
  - Indian Income Tax PAN: BNZPK4829L
  - UIDAI Aadhaar Number: 4829 1048 9201
  - Client Terminal IP: 192.168.1.108

[2026-11-27T08:15:10.820Z] [BILLING-CORE] Processing dispute for transaction #TXN-773019:
  - Cardholder Name: Arjun Mehta
  - Primary Card Number: 4242-4242-4242-4242 (Valid Luhn Visa Test Card)
  - Secondary Backup Card: 4012 8888 8888 1881 (Valid Luhn Visa Card)
  - Merchant Reference Order ID: ORD-9823-4412-8901-2345 (ATTENTION: 16-digit non-Luhn string - MUST NOT be redacted as card!)
  - Shipping Confirmation Ref: 9876543210987654 (ATTENTION: 16-digit non-Luhn tracking number - MUST NOT be flagged!)
  - Billing Dispute Officer: sarah.jenkins@us-partners.com, Ext Phone: +1 (555) 382-9012

[2026-11-27T08:16:45.319Z] [INCIDENT-REPORT] Escalation ticket dispatched to SOC Level 2:
  - Lead Security Engineer: devops-alerts@internal-cloud.io
  - Remote Gateway IP: 172.16.254.1
  - Customer Callback Requested: +91 98765 43210 (Repeat contact for Arjun Mehta)
  - Secondary Emergency Contact: 9876543210
  - Identity Confirmation PAN: BNZPK4829L (Repeat PAN confirmation)
  - Secondary Citizen ID (Aadhaar): 6521-9034-7182
  - Resolution notification queued for: arjun.mehta@fintechglobal.in
[2026-11-27T08:17:00.000Z] [SEC-OPS-GATEWAY] Log snapshot archived. Audit hash: 8e4b31a90c29f4b7.`
  },
  {
    id: 'csv_dataset',
    title: 'Customer Export Records (.csv)',
    description: 'Tabular format to test CSV parsing, retaining row structure and comma delimiters.',
    content: `Ticket_ID,Customer_Name,Email_Address,Phone_Number,IP_Address,PAN_Number,Aadhaar_UID,Payment_Card,Non_Luhn_Order_Ref
TCK-1001,Priya Sharma,priya.sharma@domain.co.in,+91 98123 45678,192.168.1.55,ABCDE1234F,2345 6789 0123,4242-4242-4242-4242,ORD-9823-4412-8901-2345
TCK-1002,Rahul Verma,rahul.verma@corp.net,9823456789,10.0.4.12,XYZPK9876M,7890-1234-5678,4012 8888 8888 1881,ORD-1111-2222-3333-4449
TCK-1003,Priya Sharma,priya.sharma@domain.co.in,+91 98123 45678,192.168.1.55,ABCDE1234F,2345 6789 0123,4242-4242-4242-4242,TRACK-9876543210987654`
  },
  {
    id: 'support_email',
    title: 'Escalated Customer Support Ticket',
    description: 'Unstructured customer email thread with repeated sensitive attributes.',
    content: `From: "Vikram Malhotra" <vikram.malhotra@zenithtech.org>
To: <support-tier3@cloudservice.com>, CC: <vikram.malhotra@zenithtech.org>
Date: Fri, 27 Nov 2026 09:30:15 +0530
Subject: URGENT: Unauthorized charge on card 4242-4242-4242-4242 for Order 9823-4412-8901-2345

Hi Team,

I noticed a charge of Rs 14,999 on my credit card 4242-4242-4242-4242 for invoice ORD-9823-4412-8901-2345.
I was accessing the service from my office Wi-Fi at 192.168.0.104.
My verified account PAN is BKXPM7721Q and my Aadhaar registered on file is 3344 5566 7788.

Please call me back immediately at +91 99887 76655 or on my direct desk line 9988776655.
You can also reach my finance manager at anita.roy@zenithtech.org or +1 (555) 901-2345.

Thanks,
Vikram Malhotra (vikram.malhotra@zenithtech.org)
IP: 192.168.0.104`
  }
];

export const DEFAULT_SAMPLE = SAMPLES[0].content;

export type VerificationStatus =
  | "matched"
  | "needs_review"
  | "mismatch"
  | "unreadable";

export type VerificationResult = {
  status: VerificationStatus;
  explanation: string;
};

const checklistByCategory: Record<string, readonly string[]> = {
  rental_property: [
    "Rental or lease agreement",
    "Rent and security-deposit payment records",
    "Written communications with the landlord or property manager",
    "Repair requests, notices, or property-condition records",
  ],
  employment: [
    "Employment agreement or offer letter",
    "Recent payslips or wage records",
    "Work-related notices or communications",
    "Records of hours worked or attendance",
  ],
  consumer: [
    "Receipt, invoice, or order confirmation",
    "Warranty or service terms",
    "Written communications with the seller or service provider",
    "Photos or records documenting the product or service issue",
  ],
  family_domestic_violence: [
    "Marriage certificate or family relationship proof",
    "Medical reports, injury records, or hospital bills",
    "Messages, emails, call logs, or written threats",
    "Income records, bank statements, or expense receipts",
  ],
  cybercrime: [
    "Bank statements or unauthorized transaction records",
    "Screenshots of fraudulent messages, websites, or profiles",
    "Account recovery notices, emails, or device alerts",
    "Written complaint or acknowledgement from your bank or platform",
  ],
};

type DocumentRule = {
  label: string;
  indicators: readonly RegExp[];
  minimumIndicators?: number;
  requiredIndicators?: readonly number[];
};

const rulesByCategory: Record<string, Record<string, DocumentRule>> = {
  rental_property: {
    "Rental or lease agreement": {
      label: "rental agreement",
      requiredIndicators: [0],
      indicators: [
        /\b(?:rental|lease|tenancy)\s+agreement\b|\b(?:lease|tenancy)\s+contract\b/i,
        /\b(?:landlord|lessor)\b/i,
        /\b(?:tenant|lessee|renter)\b/i,
        /\b(?:monthly rent|security deposit|rental period|lease term|property address)\b/i,
      ],
    },
    "Rent and security-deposit payment records": {
      label: "rental payment record",
      minimumIndicators: 3,
      requiredIndicators: [0, 2],
      indicators: [
        /\b(?:transaction|payment|receipt|transfer|upi|bank reference|transaction id)\b/i,
        /\b(?:amount|paid|payment date|date of payment|total)\b/i,
        /\b(?:security deposit|rental deposit|rent|tenancy)\b/i,
        /\b(?:landlord|property manager|tenant|rental property)\b/i,
      ],
    },
    "Written communications with the landlord or property manager": {
      label: "communication with a landlord or property manager",
      requiredIndicators: [0, 1],
      indicators: [
        /\b(?:dear|from:|to:|subject:|message|email|whatsapp)\b/i,
        /\b(?:landlord|property manager|tenant|renter)\b/i,
        /\b(?:requested|replied|responded|please|regarding|following up)\b/i,
      ],
    },
    "Repair requests, notices, or property-condition records": {
      label: "property repair or condition record",
      requiredIndicators: [0],
      indicators: [
        /\b(?:repair|maintenance|inspection|condition report|damage|leak|mould|mold)\b/i,
        /\b(?:property|apartment|house|rental|tenant|landlord)\b/i,
        /\b(?:reported|request|notice|photograph|before|after|issue)\b/i,
      ],
    },
  },
  employment: {
    "Employment agreement or offer letter": {
      label: "employment agreement or offer letter",
      requiredIndicators: [0],
      indicators: [
        /\b(?:employment|appointment|offer)\s+(?:agreement|letter)\b|\bterms of employment\b/i,
        /\b(?:employer|company|employee|candidate)\b/i,
        /\b(?:position|job title|role|joining date|start date)\b/i,
        /\b(?:salary|wage|compensation|work location|notice period)\b/i,
      ],
    },
    "Recent payslips or wage records": {
      label: "salary or wage record",
      minimumIndicators: 3,
      requiredIndicators: [0],
      indicators: [
        /\b(?:salary|wage|payroll|payslip|pay slip|earnings)\b/i,
        /\b(?:employee name|employee id|employee number|staff id)\b/i,
        /\b(?:employer|company|pay period|salary period|month of)\b/i,
        /\b(?:net pay|gross pay|deduction|amount paid|payment date)\b/i,
      ],
    },
    "Work-related notices or communications": {
      label: "employment-related communication",
      requiredIndicators: [0, 1],
      indicators: [
        /\b(?:email|message|letter|notice|communication|from:|to:|subject:)\b/i,
        /\b(?:employer|employee|manager|human resources|hr department)\b/i,
        /\b(?:resignation|termination|salary|workplace|employment|attendance)\b/i,
      ],
    },
    "Records of hours worked or attendance": {
      label: "work-hours or attendance record",
      requiredIndicators: [0],
      indicators: [
        /\b(?:attendance|timesheet|time sheet|working hours|hours worked|clock in|clock out)\b/i,
        /\b(?:employee|staff|worker|employer|company)\b/i,
        /\b(?:date|shift|total hours|overtime|present|absent)\b/i,
      ],
    },
  },
  consumer: {
    "Receipt, invoice, or order confirmation": {
      label: "purchase invoice or receipt",
      minimumIndicators: 3,
      requiredIndicators: [0, 1],
      indicators: [
        /\b(?:invoice|tax invoice|receipt|order confirmation|purchase order)\b/i,
        /\b(?:seller|merchant|store|supplier|vendor)\b/i,
        /\b(?:invoice number|receipt number|order number|transaction id)\b/i,
        /\b(?:product|item|description|quantity|total amount|purchase date)\b/i,
      ],
    },
    "Warranty or service terms": {
      label: "warranty or service terms",
      requiredIndicators: [0],
      indicators: [
        /\b(?:warranty|guarantee|service terms|terms and conditions|service plan)\b/i,
        /\b(?:coverage|covered|exclusions|repair|replacement|valid until)\b/i,
        /\b(?:product|service|manufacturer|provider|customer)\b/i,
      ],
    },
    "Written communications with the seller or service provider": {
      label: "communication with a seller or service provider",
      requiredIndicators: [0, 1],
      indicators: [
        /\b(?:email|message|letter|complaint|from:|to:|subject:)\b/i,
        /\b(?:seller|merchant|service provider|customer support|company)\b/i,
        /\b(?:refund|return|replacement|defect|service|request|response)\b/i,
      ],
    },
    "Photos or records documenting the product or service issue": {
      label: "product or service issue record",
      requiredIndicators: [0],
      indicators: [
        /\b(?:product complaint|defective|damaged|faulty|not working|service issue)\b/i,
        /\b(?:product|item|service|model|serial number)\b/i,
        /\b(?:reported|issue|damage|description|date|photograph|photo)\b/i,
      ],
    },
  },
  family_domestic_violence: {
    "Marriage certificate or family relationship proof": {
      label: "marriage or family relationship proof",
      requiredIndicators: [0],
      indicators: [
        /\b(?:marriage certificate|marriage registration|certificate of marriage|family certificate|birth certificate|legal heir)\b/i,
        /\b(?:spouse|husband|wife|bride|groom|married|date of marriage)\b/i,
        /\b(?:registrar|registration number|certificate number|parents|dependent)\b/i,
      ],
    },
    "Medical reports, injury records, or hospital bills": {
      label: "medical or injury record",
      requiredIndicators: [0],
      indicators: [
        /\b(?:medical report|injury report|discharge summary|hospital bill|mlc|medico-legal|prescription)\b/i,
        /\b(?:patient|doctor|physician|hospital|clinic|treatment|diagnosis)\b/i,
        /\b(?:injury|bruise|fracture|examination|admission date|amount)\b/i,
      ],
    },
    "Messages, emails, call logs, or written threats": {
      label: "threatening or abusive communication",
      requiredIndicators: [0, 1],
      indicators: [
        /\b(?:message|email|whatsapp|sms|call log|chat|from:|to:|subject:)\b/i,
        /\b(?:threat|threaten|abuse|harass|domestic|hurt|leave the house|dowry|maintenance)\b/i,
        /\b(?:date|sent|received|husband|wife|spouse|in-laws|family)\b/i,
      ],
    },
    "Income records, bank statements, or expense receipts": {
      label: "income, bank, or household expense record",
      requiredIndicators: [0],
      indicators: [
        /\b(?:bank statement|account statement|income tax|itr|salary slip|payslip|expense receipt|school fee|tuition fee)\b/i,
        /\b(?:opening balance|closing balance|gross income|net pay|amount paid|monthly expense|debit|credit)\b/i,
        /\b(?:maintenance|household|dependent|child|account number|statement period|date)\b/i,
      ],
    },
  },
  cybercrime: {
    "Bank statements or unauthorized transaction records": {
      label: "bank statement or unauthorized transaction record",
      requiredIndicators: [0],
      indicators: [
        /\b(?:bank statement|account statement|transaction record|transaction alert|upi|imps|neft|rtgs)\b/i,
        /\b(?:unauthorized|disputed|fraud|debited|debit|transaction id|utr|reference number)\b/i,
        /\b(?:account number|amount|balance|beneficiary|date|transfer)\b/i,
      ],
    },
    "Screenshots of fraudulent messages, websites, or profiles": {
      label: "fraudulent message, website, or profile record",
      requiredIndicators: [0],
      indicators: [
        /\b(?:screenshot|phishing|scam|fraudulent|fake profile|fake account|impersonation|morph|blackmail|http|https|url)\b/i,
        /\b(?:message|sms|email|website|link|social media|profile|username|whatsapp|telegram)\b/i,
        /\b(?:otp|kyc|qr code|payment|threat|harass|money|account)\b/i,
      ],
    },
    "Account recovery notices, emails, or device alerts": {
      label: "account security or recovery notice",
      requiredIndicators: [0],
      indicators: [
        /\b(?:password reset|password changed|recovery email|recovery phone|security alert|login alert|suspicious login|new sign-in|two-factor|otp)\b/i,
        /\b(?:account|email|device|ip address|location|unauthorized access|compromised)\b/i,
        /\b(?:from:|subject:|date|time|verify|secure your account)\b/i,
      ],
    },
    "Written complaint or acknowledgement from your bank or platform": {
      label: "cybercrime, bank, or platform complaint acknowledgement",
      requiredIndicators: [0],
      indicators: [
        /\b(?:complaint|acknowledgement|acknowledgment|ticket number|reference number|case id|grievance|fir|ncrp)\b/i,
        /\b(?:bank|cyber|cybercrime|police|platform|support|portal|fraud department)\b/i,
        /\b(?:reported|submitted|date|unauthorized|transaction|account|under review)\b/i,
      ],
    },
  },
};

const unrelatedDocumentRules: readonly DocumentRule[] = [
  {
    label: "bank statement",
    indicators: [
      /\b(?:bank statement|account statement|statement period)\b/i,
      /\b(?:opening balance|closing balance|account number|available balance)\b/i,
      /\b(?:debit|credit|withdrawal|deposit|transaction date)\b/i,
    ],
  },
  {
    label: "medical record",
    indicators: [
      /\b(?:medical report|patient|diagnosis|clinical|hospital)\b/i,
      /\b(?:doctor|physician|prescription|treatment|medical record)\b/i,
    ],
  },
];

function indicatorCount(text: string, indicators: readonly RegExp[]) {
  return indicators.reduce(
    (count, indicator) => count + Number(indicator.test(text)),
    0,
  );
}

function hasRuleEvidence(rule: DocumentRule, text: string) {
  const requiredIndicators = rule.minimumIndicators ?? 2;
  const hasRequiredIndicators = (rule.requiredIndicators ?? []).every((index) =>
    rule.indicators[index].test(text),
  );
  return (
    indicatorCount(text, rule.indicators) >= requiredIndicators &&
    hasRequiredIndicators
  );
}

export function isSupportedDocumentType(category: string, documentType: string) {
  if (!Object.prototype.hasOwnProperty.call(checklistByCategory, category)) {
    return false;
  }
  return checklistByCategory[category].includes(documentType);
}

export function verifyDocumentType(
  category: string,
  documentType: string,
  text: string,
): VerificationResult {
  if (!text.trim()) {
    return {
      status: "unreadable",
      explanation: "The PDF has no extractable text. Upload a text-based PDF or review the file yourself.",
    };
  }

  const categoryRules = Object.prototype.hasOwnProperty.call(
    rulesByCategory,
    category,
  )
    ? rulesByCategory[category]
    : undefined;
  const requestedRule =
    categoryRules &&
    Object.prototype.hasOwnProperty.call(categoryRules, documentType)
      ? categoryRules[documentType]
      : undefined;
  if (!requestedRule) {
    return {
      status: "needs_review",
      explanation: "The requested checklist type could not be verified. Please review the document yourself.",
    };
  }

  const requestedMatches = hasRuleEvidence(requestedRule, text);
  if (requestedMatches) {
    return {
      status: "matched",
      explanation: `The extracted text contains several indicators associated with a ${requestedRule.label}. This is a preliminary type match only.`,
    };
  }

  const otherRules = [
    ...Object.entries(rulesByCategory).flatMap(([ruleCategory, rules]) =>
      Object.entries(rules)
        .filter(
          ([otherType]) =>
            ruleCategory !== category || otherType !== documentType,
        )
        .map(([, rule]) => rule),
    ),
    ...unrelatedDocumentRules,
  ];
  const likelyOtherType = otherRules.find(
    (rule) => hasRuleEvidence(rule, text),
  );

  if (likelyOtherType && !requestedMatches) {
    return {
      status: "mismatch",
      explanation: `The extracted text appears more consistent with a ${likelyOtherType.label} than the requested ${requestedRule.label}. Please review or replace the file.`,
    };
  }

  return {
    status: "needs_review",
    explanation: `Some text was extracted, but it does not provide enough indicators to determine whether this is a ${requestedRule.label}. Please review it yourself.`,
  };
}

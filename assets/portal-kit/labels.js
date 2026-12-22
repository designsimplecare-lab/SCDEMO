/* SimpleCare document labels, shared by the doctor and MOA portals.
   Daniel's Incoming and Outgoing Document Labelling Standard, SC-LAB-001 v2.6 (22 Dec 2026).
   Label: Type — Description — Source — Date — Amendment. Only fields that are known; never guessed.
   Never in a label: patient name, health number, birth date, results, diagnoses, internal numbers, college numbers, medicine names, workflow status.
   Each document type has one home in the chart (LB.sec), so a labelled document goes to its section by itself. */
(function(){
  var LB = window.LB = {};
  /* the 37 approved document types, by who sends them */
  LB.IN = ['Lab Report', 'Microbiology Report', 'Imaging Report', 'Pathology Report', 'Diagnostic Report', 'Screening Result', 'Consult Report', 'Follow-up Letter', 'Operative Report', 'Procedure Report',
    'Emergency Department Report', 'Admission Report', 'Discharge Summary', 'Hospital Notice', 'Allied Health Report', 'Pharmacy Request', 'Immunization Record', 'WorkSafeBC Correspondence', 'Clinical Correspondence', 'Photo',
    'Unlabelled Clinical Document', 'Booking Confirmation', 'Referral Acknowledgement', 'Requisition Returned', 'Administrative Correspondence', 'Received Form'];
  LB.OUT = ['Prescription', 'Lab Requisition', 'Imaging Requisition', 'Pathology Requisition', 'Diagnostic Requisition', 'Referral', 'Completed Form', 'WorkSafeBC Form', 'Medical Note', 'Delivery Receipt', 'Fax Failed'];
  /* chart sections. The standard names the types; which section each one goes to is ours, from Daniel's chart menu (22 Dec) */
  LB.NAMES = {results:'Results', imaging:'Imaging', consults:'Consults', procedures:'Procedural reports', surgical:'Surgical reports', documents:'Documents'};
  var SEC = {'Lab Report':'results', 'Microbiology Report':'results', 'Pathology Report':'results', 'Diagnostic Report':'results', 'Screening Result':'results', 'Imaging Report':'imaging',
    'Consult Report':'consults', 'Follow-up Letter':'consults', 'Allied Health Report':'consults', 'Referral Acknowledgement':'consults', 'Procedure Report':'procedures', 'Operative Report':'surgical'};
  LB.type = function(label){ return String(label || '').split(' — ')[0]; };
  LB.sec = function(label){ return SEC[LB.type(label)] || 'documents'; };
  LB.secName = function(label){ return LB.NAMES[LB.sec(label)]; };
  /* section 2: a lab, imaging, testing or screening facility is a column, not part of the label */
  LB.noSrc = function(type){ return /^(Lab Report|Microbiology Report|Imaging Report|Diagnostic Report|Screening Result|Photo|Received Form|Lab Requisition|Imaging Requisition|Diagnostic Requisition)$/.test(type); };
  LB.join = function(){ return [].slice.call(arguments).filter(Boolean).join(' — '); };
  LB.dot = function(iso){ return String(iso || '').replace(/-/g, '.'); };
  /* o: {t:type, de:description, src:source, iso:event date (may be partial), rep:reported date, rcv:received date, am:'Amended' or 'Addendum'} */
  LB.build = function(o){
    return LB.join(o.t, o.de, LB.noSrc(o.t) ? '' : o.src, o.iso ? LB.dot(o.iso) : o.rep ? 'Reported ' + LB.dot(o.rep) : o.rcv ? 'Received ' + LB.dot(o.rcv) : '', o.am);
  };
  LB.upTo3 = function(L){ return L.length > 3 ? L.slice(0, 3).join(', ') + ' +' + (L.length - 3) + ' more' : L.join(', '); };
  /* test names: the wording of the BC requisition (HLTH 1901), in its order; anything else keeps the laboratory's own name */
  var TESTS = [
    ['Hematology Profile', /^(complete blood count|hematology profile|mcv|platelet count|wbc)/i], ['Hemoglobin', /^h(a)?emoglobin$/i], ['INR', /^inr$|prothrombin time \(inr\)/i], ['Ferritin', /^ferritin|\(ferritin first/i], ['Hemochromatosis DNA Testing', /c282y/i],
    ['Throat Swab Culture', /^throat (swab )?culture|^throat$/i], ['Sputum Culture', /^sputum/i], ['Blood Culture', /^blood culture/i], ['Urine – Dipstick, Urine Culture', /^dipstick \+ culture/i], ['Urine – Dipstick', /^urinalysis|^urine dipstick$|^dipstick/i], ['Urine – Microscopy', /^microscopy/i], ['Urine Culture', /^urine culture|^culture \(sympt/i],
    ['Group B Streptococcus Culture', /^group b strep/i], ['Vaginal Swab Culture', /vaginosis|^pre-pubertal/i], ['Hepatitis B (HBsAg)', /^hbsag/i], ['Hepatitis C (anti-HCV)', /^anti-hcv/i],
    ['Colon Fecal Immunochemical Test', /^fit\b/i], ['Electrocardiogram 12 Lead', /^ecg$|^electrocardiogram|^12-lead ecg/i],
    ['Glucose – fasting', /^glucose.{0,3}fasting/i], ['Glucose – random', /^glucose.{0,3}random/i], ['Glucose Tolerance Test', /^gtt/i], ['Hemoglobin A1c', /a1c/i], ['Albumin/Creatinine Ratio (ACR) – Urine', /albumin.{0,4}(to )?creatinine ratio|^urine acr/i],
    ['Full Lipid Profile', /^(full lipid|lipid panel|ldl|hdl|triglycerides|total cholesterol)/i], ['Follow-up Lipid Profile', /^follow-up lipid/i], ['Apo B', /^apo b/i], ['TSH', /^tsh|\(tsh (first|only)/i], ['fT4', /^(free t4|ft4)/i],
    ['Sodium', /^sodium/i], ['Potassium', /^potassium/i], ['Albumin', /^albumin$/i], ['Alk Phos', /^alk(aline)? phos/i], ['ALT', /^alt$/i], ['Bilirubin', /^bilirubin/i], ['GGT', /^ggt/i],
    ['Creatinine / eGFR', /^(creatinine|estimated glomerular|egfr)/i], ['Calcium', /^calcium/i], ['Creatine Kinase (CK)', /^creatine kinase/i], ['PSA', /^(psa|prostate-specific)/i], ['B12', /^(vitamin )?b12/i]
  ];
  LB.test = function(n){ n = String(n || '').trim(); for(var i = 0; i < TESTS.length; i++) if(TESTS[i][1].test(n)) return TESTS[i][0]; return n; };
  LB.tests = function(L){
    var at = function(n){ for(var i = 0; i < TESTS.length; i++) if(TESTS[i][0] === n) return i; return 99; }, out = L.map(LB.test).filter(function(v, i, a){ return a.indexOf(v) === i; });
    return LB.upTo3(out.map(function(n, i){ return [n, at(n), i]; }).sort(function(a, b){ return a[1] - b[1] || a[2] - b[2]; }).map(function(x){ return x[0]; }));
  };
  /* sections 9 and 10: Modality, Body Part, Side, Views, from the fixed list (169 X-ray and 70 ultrasound exams), so the exam ordered is the label */
  var unpack = function(s){ var out = []; s.split(';').forEach(function(x){ var p = x.split('|'); if(!p[1]) out.push(p[0]); else p[1].split('').forEach(function(c){ out.push(p[0] + ' ' + {L:'Left', R:'Right', B:'Bilateral'}[c]); }); }); return out; };
  LB.XRAY = unpack('Abdomen 2 Views;Abdomen 1 View;Acromioclavicular Joint|LR;Acromioclavicular Joints|B;Ankle|LRB;Calcaneus|LRB;Chest 1 View;Chest 2 Views;Chest Apical Views;Clavicle|LRB;Elbow|LRB;Femur|LRB;Foot|LRB;Foot and Ankle|LRB;Forearm|LRB;Hand|LRB;Hip|LRB;Humerus|LRB;Knee|LRB;Abdomen (Kidneys, Ureters and Bladder);Patella|LRB;Pelvis;Pelvis and Hip|LR;Pelvis and Hips|B;Pelvis Special Views;Ribs|LRB;Sacroiliac Joints;Sacrum and Coccyx;Sacrum;Coccyx;Scaphoid|LRB;Scapula|LRB;Shoulder|LRB;Cervical Spine;Thoracic Spine;Lumbar Spine;Thoracic and Lumbar Spine;Cervical and Thoracic Spine;Cervical and Lumbar Spine;Whole Spine (Cervical, Thoracic and Lumbar);Thoracic Spine Lateral (Vertebral Fracture);Lumbar Spine Lateral (Vertebral Fracture);Thoracic and Lumbar Spine Lateral (Vertebral Fracture);Sternoclavicular Joints;Sternoclavicular Joint|LR;Sternum;Sternum and Sternoclavicular Joints;Temporomandibular Joints;Temporomandibular Joint|LR;Tibia and Fibula|LRB;Toe|LR;Great Toe|LR;2nd Toe|LR;3rd Toe|LR;4th Toe|LR;5th Toe|LR;Wrist|LRB;Thumb|LRB;Index Finger|LR;Middle Finger|LR;Ring Finger|LR;Little Finger|LR;Acromioclavicular Joint and Clavicle|LR;Ankle and Calcaneus|LR;Chest and Ribs|LRB;Femur and Knee|LR;Foot and Calcaneus|LRB;Forearm and Elbow|LR;Forearm and Wrist|LR;Hand and Scaphoid|LR;Hand and Wrist|LRB;Humerus and Elbow|LR;Lumbar Spine and Sacroiliac Joints;Pelvis and Femur|LRB;Shoulder and Acromioclavicular Joint|LR;Shoulder and Clavicle|LR;Shoulder and Humerus|LR;Shoulder and Scapula|LR;Shoulder, Clavicle, Acromioclavicular Joint and Scapula|LR;Talus|LR;Tibia, Fibula and Ankle|LR;Tibia, Fibula and Knee|LR;Wrist and Scaphoid|LR;Knee Skyline View|LRB;Knee Standing, Skyline and Lateral Views|LRB;Knee and Patella|LR');
  LB.US = unpack('Abdomen;Abdomen with Doppler;Abdominal Aorta;Liver;Gallbladder;Abdominal Wall;Abdomen and Pelvis;Kidneys and Bladder;Bladder with Post-Void Residual;Kidneys;Kidneys and Bladder with Post-Void Residual;Pelvis;Pelvis Transvaginal;Pelvis Transabdominal and Transvaginal;Pelvis Intrauterine Device Assessment;Pelvis Intrauterine Device Removal;Obstetric Dating;Scrotum with Doppler;Scrotum for Varicocele;Neck;Thyroid;Carotid Arteries with Doppler;Salivary Glands;Temporal Arteries;Breast|LRB;Axilla;Groin|LRB;Inguinal Hernia|LRB;Hip|LRB;Superficial Soft Tissue;Soft Tissue Abdomen;Soft Tissue Axilla;Soft Tissue Pelvis;Soft Tissue Upper Extremity;Soft Tissue Lower Extremity;Soft Tissue Foot|LRB;Soft Tissue Ankle|LRB;Shoulder|LRB;Knee|LRB;Elbow|LR;Wrist|LR;Hand|LRB;Foot|LRB;Ankle|LRB;Achilles Tendon|LR');
  var caps = function(t){ return String(t).replace(/(^|[\s(\/-])([a-z])(?!nd\b|r\b)/g, function(m, a, c){ return a + c.toUpperCase(); }).replace(/\b(And|With|For|Of)\b/g, function(w){ return w.toLowerCase(); }); };
  LB.exam = function(mod, exam){
    var e = String(exam || '').trim(), m = {'X-Ray':'X-ray', 'Echo':'', 'Angio/Intv':'', 'Breast Imaging':''}[mod]; if(m == null) m = mod;
    if(mod === 'Echo') return /stress/i.test(e) ? 'Stress Echocardiogram' : 'Echocardiogram';
    if(mod === 'Breast Imaging') return /ultrasound/i.test(e) ? caps('Ultrasound Breast ' + e.replace(/breast|ultrasound/ig, '').trim()).trim() : caps('Mammogram ' + e.replace(/screening|diagnostic|mammogram/ig, '').trim()).trim();
    if(mod === 'CT') e = e.replace(/,?\s*(without|with|no) contrast/i, '');
    var sd = /^(left|right|bilateral|both)\s+(.+)$/i.exec(e); if(sd) e = sd[2] + ' ' + (/both/i.test(sd[1]) ? 'Bilateral' : sd[1]);
    return (m + ' ' + caps(e)).trim();
  };
  /* a file with only its own name to go by: the type when the name says it, and nothing it does not say */
  LB.guess = function(name){
    var n = String(name || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_-]+/g, ' ').toLowerCase(), has = function(re){ return re.test(n); }, R = {t:'Unlabelled Clinical Document', de:''};
    if(has(/\b(operat|surgery|surgical)/)) R.t = 'Operative Report';
    else if(has(/colonoscop|gastroscop|endoscop|cystoscop|procedure/)){ R.t = 'Procedure Report'; R.de = has(/colonoscop/) ? 'Colonoscopy' : has(/gastroscop/) ? 'Gastroscopy' : has(/cystoscop/) ? 'Cystoscopy' : ''; }
    else if(has(/x ?ray|\bmri\b|\bct\b|ultrasound|imaging|radiolog/)){ R.t = 'Imaging Report'; }
    else if(has(/patholog|biops/)) R.t = 'Pathology Report';
    else if(has(/\becg\b|\bekg\b|holter|spirometr|sleep study/)) R.t = 'Diagnostic Report';
    else if(has(/\blabs?\b|blood ?work|blood test/)) R.t = 'Lab Report';
    else if(has(/consult|specialist/)) R.t = 'Consult Report';
    else if(has(/discharge/)) R.t = 'Discharge Summary';
    else if(has(/immuni[sz]|vaccin/)) R.t = 'Immunization Record';
    else if(has(/photo|picture|\brash\b|^img\b/)) R.t = 'Photo';
    return R;
  };
})();

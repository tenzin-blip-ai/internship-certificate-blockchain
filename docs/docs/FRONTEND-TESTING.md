# Frontend Testing Report

**Project:** Internship Certificate Verification  
**Tested by:** Sudhir  
**Role:** Frontend Website Tester  
**Website:** https://internship-certificate-blockchain.vercel.app/  
**Testing Type:** Functionality, Design, and User Experience Testing

---

## 1. Introduction

As part of my internship task, I tested the Internship Certificate Verification website to check whether its main features were working properly.

I mainly focused on certificate verification, document verification, blockchain activity history, and how the website looks and works on both desktop and mobile devices.

I also checked the buttons, input fields, messages, and overall layout to see whether the website was easy to use.

## 2. Testing Results

### Test 1: Verify Certificate ID 1

**Status: PASS**

I entered certificate ID `1` and clicked the Verify Certificate button.

The website successfully displayed the certificate details, including the document hash, IPFS CID, issuer address, and issue date.

The certificate status was shown as **VALID**.

**Result:** Certificate ID 1 was verified successfully.

### Test 2: Verify Certificate ID 2

**Status: PASS**

I entered certificate ID `2` and clicked the Verify Certificate button.

The website displayed the certificate information and showed its status as **REVOKED**.

**Result:** The system correctly identified the certificate as revoked.

### Test 3: Enter a Nonexistent Certificate ID

**Status: PASS**

I entered certificate ID `999` to check how the website handles an ID that does not exist.

The website displayed the message:

"Certificate does not exist."

**Result:** The website correctly handled the invalid certificate ID.

### Test 4: Verify Without Entering a Certificate ID

**Status: PASS**

I left the certificate ID field empty and clicked the Verify Certificate button.

The website displayed:

"Enter a valid certificate ID."

**Result:** The website correctly showed an error message when no ID was entered.

### Test 5: Verify an Original Certificate Document

**Status: PASS**

I uploaded the original registered certificate PDF and clicked Verify Document.

The website displayed:

"VALID: Document matches an active blockchain certificate."

**Result:** The website successfully recognized the original registered certificate.

### Test 6: Upload an Unrelated PDF

**Status: PASS**

I uploaded another PDF file named `react-sample-certificate (1).pdf`, which was not the registered certificate.

The website displayed:

"INVALID: Document is unregistered or revoked."

**Result:** The system correctly rejected the unregistered document.

### Test 7: Check Blockchain Activity History

**Status: PASS**

I opened the Blockchain Activity History section and clicked the Refresh History button.

The website displayed two records:

- Certificate Issued – Certificate ID: 2, Block: 12327015.
- Certificate Revoked – Certificate ID: 2, Block: 12327027.

A transaction hash was also displayed for the revocation record.

**Result:** The blockchain activity history was displayed successfully.

---

## 3. Mobile Testing

### Test 8: Open the Website on a Mobile Phone

**Status: PASS**

I opened the website on my Android mobile phone to check whether it worked properly on a smaller screen.

The website opened successfully. I checked the buttons, text, input fields, and different sections.

The page displayed the content vertically, and I could scroll normally without moving the screen left and right.

**Result:** The website was accessible and easy to navigate on my mobile phone.

---

## 4. Website Design and User Experience

### Test 9: Check Buttons, Text, and Layout

**Status: PASS**

I checked the overall appearance of the website and tried to understand how easy it would be for a new user to use it.

Here are some things I noticed:

**What I liked:**

- The website has a simple and clean design.
- The different sections are easy to identify.
- The green buttons are easy to notice.
- Red error messages make it clear when something goes wrong.
- The white sections help separate different functions.
- The mobile layout is easy to scroll through.

**Things that could be improved:**

- Some headings and text could be slightly smaller on mobile screens.
- Spacing between sections could be more consistent.
- The file upload section could be made easier to use on mobile.
- The layout could be improved further for smaller devices.

**Result:** Overall, the website is simple to understand and easy to use, but a few design improvements could make the experience better.

---

## 5. Summary of Testing

I completed all nine testing activities.

| No. | Test | Result |
|---|---|---|
| 1 | Verify Certificate ID 1 | PASS |
| 2 | Verify Certificate ID 2 | PASS |
| 3 | Nonexistent Certificate ID (999) | PASS |
| 4 | Empty Certificate ID | PASS |
| 5 | Original Certificate Document | PASS |
| 6 | Unrelated PDF Document | PASS |
| 7 | Blockchain Activity History | PASS |
| 8 | Mobile Responsiveness | PASS |
| 9 | Website Design and User Experience | PASS |

**Total Tests:** 9  
**Passed:** 9  
**Failed:** 0

---

## 6. Screenshots and Evidence

I captured screenshots during the testing process to show the actual results.

The screenshots include:

1. Successful verification of Certificate ID 1.
2. Verification of revoked Certificate ID 2.
3. Error message for Certificate ID 999.
4. Empty certificate ID validation message.
5. Successful verification of the original PDF.
6. Rejection of the unrelated PDF.
7. Blockchain activity history.
8. Website layout on a mobile phone.

These screenshots provide evidence of the tests I performed.

---

## 7. Suggestions for Improvement

After testing the website, I think the following changes could make it better:

1. Make the mobile layout a little more compact.
2. Improve the spacing and alignment of different sections.
3. Make uploading documents easier on mobile devices.
4. Keep error and success messages clear and easy to understand.
5. Improve the overall appearance on different screen sizes.

---

## 8. Final Conclusion

Overall, I found the Internship Certificate Verification website easy to understand and use.

I tested the main features, including certificate verification, document verification, and blockchain activity history. The website correctly identified valid, revoked, and nonexistent certificates. It also successfully recognized the original certificate document and rejected an unrelated PDF.

I also checked the website on my mobile phone and found that the layout worked well without requiring horizontal scrolling.

There are a few areas where the design and mobile experience could be improved, but overall, the website performed well during my testing.

**Tested by:** Sudhir  
**Role:** Frontend Website Tester

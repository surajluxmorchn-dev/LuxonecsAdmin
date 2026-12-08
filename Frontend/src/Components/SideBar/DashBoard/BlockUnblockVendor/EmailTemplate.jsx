import React from 'react';
export const formatDateDDMMYYYY = (dateInput = new Date()) => {

  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);

  if (isNaN(d.getTime())) return String(dateInput || '—');

  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

};
export const computeBlockEndDate = (startDateInput = new Date(), duration = '24 Hours') => {

  if (!duration || duration === 'Permanent') return 'Not Applicable';

  if (duration.startsWith('Until ')) {

    const raw = duration.replace('Until ', '');

    const d = new Date(raw);

    return isNaN(d.getTime()) ? raw : formatDateDDMMYYYY(d);

  }

  const d = startDateInput instanceof Date ? new Date(startDateInput.getTime()) : new Date(startDateInput);

  if (isNaN(d.getTime())) return 'Not Applicable';

  if (duration === '24 Hours') d.setDate(d.getDate() + 1);

  else if (duration === '7 Days') d.setDate(d.getDate() + 7);

  else if (duration === '14 Days') d.setDate(d.getDate() + 14);

  else if (duration === '30 Days') d.setDate(d.getDate() + 30);

  else return duration;



  return formatDateDDMMYYYY(d);

};

export const generateVendorBlockBody = ({ vendor = {}, details = {}, admin = {} }) => {

  const isPermanent = details?.duration === 'Permanent';

  const blockType = isPermanent ? 'Permanent' : 'Temporary';

  const duration = details?.duration || '24 Hours';

  const vendorName = vendor?.name || 'Green Arena Sports';

  const reason = details?.reason || vendor?.blockedReason || 'Policy Violation.';

  const startDate = details?.startDate || formatDateDDMMYYYY(new Date());

  const endDate = isPermanent ? 'Not Applicable' : (details?.endDate || computeBlockEndDate(new Date(), duration));

  const supportEmail = admin?.supportEmail || 'support@cityspace.in';

  const contactInfo = admin?.contactInfo || '+91 (800) 123-4567';
  return `Dear ${vendorName},
Vendor Account Blocked
We regret to inform you that your CitySpace vendor account has been blocked following an administrative review due to policy or compliance-related concerns.
BLOCK SUMMARY:
• Vendor Name:       ${vendorName}

• Account Status:    BLOCKED

• Block Type:        ${blockType}

• Block Duration:    ${duration}

• Block Start Date:  ${startDate}

• Block End Date:    ${endDate}

REASON FOR BLOCKING:
${reason}
WHAT HAPPENS NEXT?
For temporary blocks, your account may be eligible for reactivation after the specified period, subject to platform policies and administrative approval. Permanent blocks will remain in effect without automatic reactivation.
NEED ASSISTANCE?
If you believe this action was taken incorrectly or require clarification, please contact the CitySpace administration team through our official support channels.
Thank you for your understanding and cooperation.
Regards,
Administration Team

CitySpace Platform

${supportEmail}

${contactInfo}`;

};

export const generateVendorUnblockBody = ({ vendor = {}, details = {}, admin = {} }) => {

  const vendorName = vendor?.name || 'Green Arena Sports';

  const actionDateStr = formatDateDDMMYYYY(new Date());

  const reason = details?.unblockNote || 'Issue resolved and verified by admin';

  const supportEmail = admin?.supportEmail || 'support@cityspace.in';

  const contactInfo = admin?.contactInfo || '+91 (800) 123-4567';

  return `Dear ${vendorName},
Your Vendor Account Has Been Reactivated

We are pleased to inform you that your CitySpace vendor account has been unblocked following an administrative review.

ACCOUNT STATUS: ACTIVE

Resolution: ${reason}

Reactivation Date: ${actionDateStr}



All your listings and booking services have been restored.



Regards,

Administration Team

CitySpace Platform

${supportEmail}

${contactInfo}`;

};



export const generateVendorBlockHtml = ({ vendor = {}, details = {}, admin = {} }) => {

  const isPermanent = details?.duration === 'Permanent';

  const blockType = isPermanent ? 'Permanent' : 'Temporary';

  const duration = details?.duration || '24 Hours';

  const vendorName = vendor?.name || 'Green Arena Sports';

  const reason = details?.reason || vendor?.blockedReason || 'Policy Violation.';

  const startDate = details?.startDate || formatDateDDMMYYYY(new Date());

  const endDate = isPermanent ? 'Not Applicable' : (details?.endDate || computeBlockEndDate(new Date(), duration));

  const supportEmail = admin?.supportEmail || 'support@cityspace.in';

  const contactInfo = admin?.contactInfo || '+91 (800) 123-4567';

  const logoUrl = typeof window !== 'undefined' ? `${window.location.origin}/assets/logo.png` : 'logo.png';



  return `<!DOCTYPE html>

<html>

<head><meta charset="utf-8"></head>

<body style="margin: 0; padding: 24px 0; background-color: #f1f5f9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">

  <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">

    <tr>

      <td style="padding: 32px 32px 24px 32px;">

        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 20px;">

          <tr><td><img src="${logoUrl}" alt="CitySpace Logo" style="height: 40px; max-width: 170px; display: block; border: 0;" /></td></tr>

        </table>

        <h1 style="margin: 0 0 18px 0; font-size: 22px; font-weight: 700; color: #b91c1c;">Vendor Account Blocked</h1>

        <p style="margin: 0 0 16px 0; font-size: 14.5px; color: #1e293b; line-height: 1.6;">Dear <strong>${vendorName}</strong>,</p>

        <p style="margin: 0 0 20px 0; font-size: 14px; color: #475569; line-height: 1.65;">

          We regret to inform you that your <strong>CitySpace</strong> vendor account has been blocked following an administrative review due to policy or compliance-related concerns.

        </p>

        <h3 style="margin: 0 0 10px 0; font-size: 15px; font-weight: 700; color: #1e293b;">Block Summary</h3>

        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="border: 1px solid #e2e8f0; border-radius: 6px; background-color: #fbfcfe; margin-bottom: 20px;">

          <tr><td style="padding: 10px 16px; font-size: 13.5px; font-weight: 600; color: #1e293b; border-bottom: 1px solid #edf2f7; width: 42%;">Vendor Name</td><td style="padding: 10px 16px; font-size: 13.5px; color: #475569; border-bottom: 1px solid #edf2f7;">${vendorName}</td></tr>

          <tr><td style="padding: 10px 16px; font-size: 13.5px; font-weight: 600; color: #1e293b; border-bottom: 1px solid #edf2f7;">Account Status</td><td style="padding: 10px 16px; font-size: 13.5px; font-weight: 700; color: #dc2626; border-bottom: 1px solid #edf2f7;">BLOCKED</td></tr>

          <tr><td style="padding: 10px 16px; font-size: 13.5px; font-weight: 600; color: #1e293b; border-bottom: 1px solid #edf2f7;">Block Type</td><td style="padding: 10px 16px; font-size: 13.5px; color: #475569; border-bottom: 1px solid #edf2f7;">${blockType}</td></tr>

          <tr><td style="padding: 10px 16px; font-size: 13.5px; font-weight: 600; color: #1e293b; border-bottom: 1px solid #edf2f7;">Block Duration</td><td style="padding: 10px 16px; font-size: 13.5px; color: #475569; border-bottom: 1px solid #edf2f7;">${duration}</td></tr>

          <tr><td style="padding: 10px 16px; font-size: 13.5px; font-weight: 600; color: #1e293b; border-bottom: 1px solid #edf2f7;">Block Start Date</td><td style="padding: 10px 16px; font-size: 13.5px; color: #475569; border-bottom: 1px solid #edf2f7;">${startDate}</td></tr>

          <tr><td style="padding: 10px 16px; font-size: 13.5px; font-weight: 600; color: #1e293b;">Block End Date</td><td style="padding: 10px 16px; font-size: 13.5px; color: #475569;">${endDate}</td></tr>

        </table>

        <h3 style="margin: 0 0 8px 0; font-size: 15px; font-weight: 700; color: #1e293b;">Reason for Blocking</h3>

        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 20px;">

          <tr><td style="background-color: #fef2f2; border-left: 4px solid #b91c1c; border-radius: 0 4px 4px 0; padding: 12px 16px; color: #991b1b; font-size: 14px; font-weight: 500;">${reason}</td></tr>

        </table>

        <h3 style="margin: 0 0 8px 0; font-size: 15px; font-weight: 700; color: #1e293b;">What Happens Next?</h3>

        <p style="margin: 0 0 16px 0; font-size: 13.5px; color: #475569; line-height: 1.6;">For temporary blocks, your account may be eligible for reactivation after the specified period, subject to platform policies and administrative approval. Permanent blocks will remain in effect without automatic reactivation.</p>

        <h3 style="margin: 0 0 8px 0; font-size: 15px; font-weight: 700; color: #1e293b;">Need Assistance?</h3>

        <p style="margin: 0 0 16px 0; font-size: 13.5px; color: #475569; line-height: 1.6;">If you believe this action was taken incorrectly or require clarification, please contact the CitySpace administration team through our official support channels.</p>

        <p style="margin: 0 0 18px 0; font-size: 13.5px; color: #475569;">Thank you for your understanding and cooperation.</p>

        <table border="0" cellpadding="0" cellspacing="0" width="100%">

          <tr><td style="font-size: 13.5px; color: #475569; line-height: 1.5;">

            <p style="margin: 0 0 4px 0;">Regards,</p>

            <p style="margin: 0 0 2px 0; font-weight: 700; color: #1e293b;">Administration Team</p>

            <p style="margin: 0 0 3px 0; color: #475569;">CitySpace Platform</p>

            <p style="margin: 0 0 2px 0;"><a href="mailto:${supportEmail}" style="color: #2563eb; text-decoration: underline;">${supportEmail}</a></p>

            <p style="margin: 0; color: #475569;">${contactInfo}</p>

          </td></tr>

        </table>

      </td>

    </tr>

    <!-- Light color bottom footer banner -->

    <tr>

      <td style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 24px; text-align: center;">

        <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 600; color: #475569;">&copy; CitySpace Administration Team</p>

        <p style="margin: 0; font-size: 11.5px; color: #64748b;">This is an automated email notification.</p>

      </td>

    </tr>

  </table>

</body>

</html>`;

};



export const dispatchVendorBlockEmail = (vendor, details, admin) => {

  if (!vendor?.email) return false;

  const bodyText = generateVendorBlockBody({ vendor, details, admin });

  const html = generateVendorBlockHtml({ vendor, details, admin });

  const subject = `Your Vendor Account Has Been Blocked - CitySpace (${vendor.id || ''})`;



  try {

    const blobHtml = new Blob([html], { type: 'text/html' });

    const blobText = new Blob([bodyText], { type: 'text/plain' });

    if (navigator?.clipboard?.write) {

      navigator.clipboard.write([

        new ClipboardItem({ 'text/html': blobHtml, 'text/plain': blobText })

      ]).catch(() => {});

    }

  } catch {}



  const mailtoUrl = `mailto:${encodeURIComponent(vendor.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

  const link = document.createElement('a');

  link.href = mailtoUrl;

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  return true;

};



export const dispatchVendorUnblockEmail = (vendor, details, admin) => {

  if (!vendor?.email) return false;

  const bodyText = generateVendorUnblockBody({ vendor, details, admin });

  const subject = `Account Reactivated: ${vendor.name} (${vendor.id || ''}) - CitySpace`;

  const mailtoUrl = `mailto:${encodeURIComponent(vendor.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

  const link = document.createElement('a');

  link.href = mailtoUrl;

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  return true;

};



export const EmailTemplate = ({ vendor = {}, details = {}, admin = {} }) => {

  const isPermanent = details?.duration === 'Permanent';

  const blockType = isPermanent ? 'Permanent' : 'Temporary';

  const duration = details?.duration || '24 Hours';



  const vendorName = vendor?.name || 'Green Arena Sports';

  const reason = details?.reason || vendor?.blockedReason || 'Policy Violation.';

  const startDate = details?.startDate || formatDateDDMMYYYY(new Date());

  const endDate = isPermanent ? 'Not Applicable' : (details?.endDate || computeBlockEndDate(new Date(), duration));



  const supportEmail = admin?.supportEmail || 'support@cityspace.in';

  const contactInfo = admin?.contactInfo || '+91 (800) 123-4567';



  return (

    <table

      align="center"

      border="0"

      cellPadding="0"

      cellSpacing="0"

      width="100%"

      style={{

        maxWidth: '600px',

        margin: '0 auto',

        backgroundColor: '#ffffff',

        border: '1px solid #e2e8f0',

        borderRadius: '8px',

        overflow: 'hidden',

        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',

        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

      }}

    >

      <tbody>

        <tr>

          <td style={{ padding: '32px 32px 24px 32px' }}>

            <div style={{ marginBottom: '20px' }}>

              <img

                src={`${import.meta.env.BASE_URL}assets/logo.png`}

                alt="CitySpace Logo"

                style={{ height: '40px', maxWidth: '170px', display: 'block', border: 0, objectFit: 'contain' }}

              />

            </div>

            <h1 style={{ margin: '0 0 18px 0', fontSize: '22px', fontWeight: 700, color: '#b91c1c' }}>

              Vendor Account Blocked

            </h1>

            <p style={{ margin: '0 0 16px 0', fontSize: '14.5px', color: '#1e293b', lineHeight: 1.6 }}>

              Dear <strong>{vendorName}</strong>,

            </p>

            <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: '#475569', lineHeight: 1.65 }}>

              We regret to inform you that your <strong>CitySpace</strong> vendor account has been blocked following an administrative review due to policy or compliance-related concerns.

            </p>

            <h3 style={{ margin: '0 0 10px 0', fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>

              Block Summary

            </h3>

            <table

              border="0"

              cellPadding="0"

              cellSpacing="0"

              width="100%"

              style={{ border: '1px solid #e2e8f0', borderRadius: '6px', backgroundColor: '#fbfcfe', marginBottom: '20px' }}

            >

              <tbody>

                <tr>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', fontWeight: 600, color: '#1e293b', borderBottom: '1px solid #edf2f7', width: '42%' }}>Vendor Name</td>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', color: '#475569', borderBottom: '1px solid #edf2f7' }}>{vendorName}</td>

                </tr>

                <tr>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', fontWeight: 600, color: '#1e293b', borderBottom: '1px solid #edf2f7' }}>Account Status</td>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', fontWeight: 700, color: '#dc2626', borderBottom: '1px solid #edf2f7' }}>BLOCKED</td>

                </tr>

                <tr>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', fontWeight: 600, color: '#1e293b', borderBottom: '1px solid #edf2f7' }}>Block Type</td>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', color: '#475569', borderBottom: '1px solid #edf2f7' }}>{blockType}</td>

                </tr>

                <tr>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', fontWeight: 600, color: '#1e293b', borderBottom: '1px solid #edf2f7' }}>Block Duration</td>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', color: '#475569', borderBottom: '1px solid #edf2f7' }}>{duration}</td>

                </tr>

                <tr>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', fontWeight: 600, color: '#1e293b', borderBottom: '1px solid #edf2f7' }}>Block Start Date</td>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', color: '#475569', borderBottom: '1px solid #edf2f7' }}>{startDate}</td>

                </tr>

                <tr>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', fontWeight: 600, color: '#1e293b' }}>Block End Date</td>

                  <td style={{ padding: '10px 16px', fontSize: '13.5px', color: '#475569' }}>{endDate}</td>

                </tr>

              </tbody>

            </table>

            <h3 style={{ margin: '0 0 8px 0', fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>

              Reason for Blocking

            </h3>

            <table border="0" cellPadding="0" cellSpacing="0" width="100%" style={{ marginBottom: '20px' }}>

              <tbody>

                <tr>

                  <td style={{ backgroundColor: '#fef2f2', borderLeft: '4px solid #b91c1c', borderRadius: '0 4px 4px 0', padding: '12px 16px', color: '#991b1b', fontSize: '14px', fontWeight: 500 }}>

                    {reason}

                  </td>

                </tr>

              </tbody>

            </table>

            <h3 style={{ margin: '0 0 8px 0', fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>

              What Happens Next?

            </h3>

            <p style={{ margin: '0 0 16px 0', fontSize: '13.5px', color: '#475569', lineHeight: 1.6 }}>

              For temporary blocks, your account may be eligible for reactivation after the specified period, subject to platform policies and administrative approval. Permanent blocks will remain in effect without automatic reactivation.

            </p>

            <h3 style={{ margin: '0 0 8px 0', fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>

              Need Assistance?

            </h3>

            <p style={{ margin: '0 0 16px 0', fontSize: '13.5px', color: '#475569', lineHeight: 1.6 }}>

              If you believe this action was taken incorrectly or require clarification, please contact the CitySpace administration team through our official support channels.

            </p>

            <p style={{ margin: '0 0 18px 0', fontSize: '13.5px', color: '#475569' }}>

              Thank you for your understanding and cooperation.

            </p>

            <table border="0" cellPadding="0" cellSpacing="0" width="100%">

              <tbody>

                <tr>

                  <td style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.5 }}>

                    <p style={{ margin: '0 0 4px 0' }}>Regards,</p>

                    <p style={{ margin: '0 0 2px 0', fontWeight: 700, color: '#1e293b' }}>Administration Team</p>

                    <p style={{ margin: '0 0 3px 0', color: '#475569' }}>CitySpace Platform</p>

                    <p style={{ margin: '0 0 2px 0' }}>

                      <a href={`mailto:${supportEmail}`} style={{ color: '#2563eb', textDecoration: 'underline' }}>{supportEmail}</a>

                    </p>

                    <p style={{ margin: 0, color: '#475569' }}>{contactInfo}</p>

                  </td>

                </tr>

              </tbody>

            </table>

          </td>

        </tr>

        <tr>

          <td style={{ backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0', padding: '16px 24px', textAlign: 'center' }}>

            <p style={{ margin: '0 0 4px 0', fontSize: '12px', fontWeight: 600, color: '#475569' }}>

              © CitySpace Administration Team

            </p>

            <p style={{ margin: 0, fontSize: '11.5px', color: '#64748b' }}>

              This is an automated email notification.

            </p>

          </td>

        </tr>

      </tbody>

    </table>

  );

};



export default EmailTemplate;


/**
 * High-Performance Email Service using Brevo (Sendinblue) Direct API
 * Replaces SMTP for better reliability and performance.
 */
const sendEmail = async (options) => {
    try {
        const apiKey = process.env.BREVO_API_KEY;
        if (!apiKey) {
            console.warn('❌ [BREVO] API Key missing. Skipping email send.');
            console.log(`--- MAIL SIMULATION --- "${options.subject}" (${String(options.to || '').split(',').length} recipient(s))`);
            return;
        }

        const url = 'https://api.brevo.com/v3/smtp/email';

        // Handle multiple recipients (comma-separated string)
        const recipientList = options.to ? options.to.split(',').map(email => ({ email: email.trim() })) : [];
        if (recipientList.length === 0) return;

        const isMulti = recipientList.length > 1;

        const body = {
            sender: {
                name: process.env.FROM_NAME || 'SOEIT Portal',
                email: process.env.FROM_EMAIL || 'ritesh221403@arkajainuniversity.ac.in'
            },
            subject: options.subject,
            htmlContent: options.html,
            textContent: options.message || 'Please view this email in an HTML-capable viewer.'
        };

        const post = async (payload) => {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'api-key': apiKey, 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(15000),
            });
            const data = await response.json().catch(() => ({}));
            if (response.ok) console.log('✅ [BREVO] Sent. Message ID:', data.messageId);
            else console.error('❌ [BREVO] Dispatch failed:', response.status, data.code || 'Unknown error');
        };

        console.log(`🚀 [BREVO] Dispatching: "${options.subject}" to ${recipientList.length} recipient(s)...`);

        if (!isMulti) {
            await post({ ...body, to: recipientList });
            return;
        }

        // Multi-recipient mail (notices/events): recipients go in BCC so nobody sees anyone else's
        // address, in batches because Brevo accepts a limited number of recipients per message.
        const BATCH = 90;
        const self = [{ email: body.sender.email }];
        for (let i = 0; i < recipientList.length; i += BATCH) {
            await post({ ...body, to: self, bcc: recipientList.slice(i, i + BATCH) });
        }
    } catch (error) {
        console.error('❌ [BREVO] Fatal API Error:', error.message);
    }
};

module.exports = sendEmail;

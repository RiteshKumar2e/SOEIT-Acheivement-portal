import '../../styles/pages/public/ContactPage.css';
import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const ContactPage = () => {
    const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        // There is no mail server behind this form: open the visitor's email app with the message filled in.
        const body = `${form.message}\n\n— ${form.name}${form.email ? ` (${form.email})` : ''}`;
        window.location.href = `mailto:soeit@arkajainuniversity.ac.in?subject=${encodeURIComponent(form.subject || 'SOEIT Portal enquiry')}&body=${encodeURIComponent(body)}`;
        setSubmitted(true);
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
            <section style={{ paddingTop: '120px', paddingBottom: '5rem' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <h1>Get in <span className="text-gradient">Touch</span></h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '500px', margin: '1rem auto 0', lineHeight: 1.8 }}>
                            Have questions about the portal? Reach out to our support team.
                        </p>
                    </div>

                    <div className="contact-grid">
                        {/* Contact Info */}
                        <div>
                            <h3 style={{ marginBottom: '1.5rem' }}>Contact Information</h3>
                            {[
                                { icon: Mail, label: 'Email', value: 'soeit@arkajainuniversity.ac.in', href: 'mailto:soeit@arkajainuniversity.ac.in', color: '#003366' },
                                { icon: Phone, label: 'Phone (AJU helpline)', value: '+91 73710 37371', href: 'tel:+917371037371', color: '#003366' },
                                { icon: MapPin, label: 'Address', value: 'Arka Jain University, Gamharia, Jamshedpur, Jharkhand 832108', color: '#003366' },
                            ].map(({ icon: Icon, label, value, href, color }) => (
                                <div key={label} className="card card-body" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                                    <div style={{ width: 44, height: 44, background: color + '20', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <Icon size={20} color={color} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, marginBottom: '0.25rem' }}>{label}</div>
                                        <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                                            {href ? <a href={href} style={{ color: '#003366', fontWeight: 600 }}>{value}</a> : value}
                                        </div>
                                    </div>
                                </div>
                            ))}

                            <div className="card card-body" style={{ marginTop: '1.5rem', background: 'var(--bg-secondary)' }}>
                                <h4 style={{ marginBottom: '0.5rem' }}>When to expect a reply</h4>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>Emails are answered by the SOEIT office on university working days. For urgent matters, call the AJU helpline.</p>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="card card-body">
                            {submitted ? (
                                <div style={{ textAlign: 'center', padding: '2rem' }}>
                                    <div style={{ width: 64, height: 64, background: 'rgba(34,197,94,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                        <CheckCircle size={32} color="var(--success-500)" />
                                    </div>
                                    <h3 style={{ marginBottom: '0.75rem', color: 'var(--success-500)' }}>Your email app should now be open</h3>
                                    <p style={{ color: 'var(--text-secondary)' }}>Your message is ready to send to soeit@arkajainuniversity.ac.in. Press Send in your email app. If nothing opened, email that address directly.</p>
                                    <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}>
                                        Send Another
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit}>
                                    <h3 style={{ marginBottom: '1.5rem' }}>Send a Message</h3>
                                    <div className="contact-form-row">
                                        <div className="form-group">
                                            <label className="form-label required">Your Name</label>
                                            <input className="form-control" placeholder="John Doe" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label required">Email Address</label>
                                            <input type="email" className="form-control" placeholder="john@example.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label required">Subject</label>
                                        <input className="form-control" placeholder="How can we help?" value={form.subject} onChange={e => setForm(p => ({ ...p, subject: e.target.value }))} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label required">Message</label>
                                        <textarea className="form-control" rows={5} placeholder="Describe your query in detail..." value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} required />
                                    </div>
                                    <button type="submit" className="btn btn-primary w-full" style={{ marginTop: '0.5rem' }}>
                                        <Send size={16} /> Write Email
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ContactPage;

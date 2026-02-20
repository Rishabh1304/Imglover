import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const SubscriptionPage = () => {
    const { user, activatePlan } = useAuth();
    const navigate = useNavigate();
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [isActivating, setIsActivating] = useState(false);

    // Mock Data based on User Account Type
    const isPremium = user?.accountType === 'premium';

    const planDetails = {
        name: isPremium ? 'Premium Plan' : 'Free Plan',
        status: isPremium ? 'Active' : 'Active',
        price: isPremium ? '₹99/month' : '₹0.00/month',
        startDate: '2024-01-01',
        expiryDate: isPremium ? '2025-01-01' : 'N/A',
        renewalDate: isPremium ? '2025-01-01' : 'N/A',
    };

    const billingInfo = {
        method: isPremium ? 'UPI' : 'N/A',
        lastPayment: isPremium ? '2023-12-01' : 'N/A',
        nextBilling: isPremium ? '2024-01-01' : 'N/A',
    };

    const invoices = isPremium ? [
        { id: 'INV-001', date: '2023-12-01', amount: '₹99', status: 'Paid' },
    ] : [];

    const plans = [
        { id: '1day', name: '1 Day Plan', price: 50, duration: '1 Day', limit: 'Max 10 images per file' },
        { id: '1month', name: '1 Month Plan', price: 99, duration: '1 Month', limit: 'Unlimited' },
        { id: '3month', name: '3 Month Plan', price: 250, duration: '3 Months', limit: 'Unlimited' },
        { id: '6month', name: '6 Month Plan', price: 550, duration: '6 Months', limit: 'Unlimited' },
        { id: '1year', name: '1 Year Plan', price: 700, duration: '1 Year', limit: 'Unlimited' },
    ];

    const handlePurchase = async () => {
        if (!selectedPlan) {
            alert('Please select a plan first.');
            return;
        }

        try {
            setIsActivating(true);
            const result = await activatePlan(selectedPlan.id);
            if (result.success) {
                alert(`Success! Your ${selectedPlan.name} is now active.`);
                navigate('/profile');
            } else {
                alert(result.message || 'Failed to activate plan.');
            }
        } catch (error) {
            alert('An error occurred during activation.');
        } finally {
            setIsActivating(false);
        }
    };

    const handleCancel = () => {
        if (window.confirm('Are you sure you want to cancel your subscription?')) {
            alert('Subscription cancelled.');
            // logic for cancel
        }
    };

    return (
        <div className="container" style={{ paddingTop: '40px', paddingBottom: '40px', maxWidth: '1000px', margin: '0 auto' }}>
            <h1 className="mb-4 text-center">Subscription & Plan</h1>

            {/* Current Plan Overview */}
            <div className="card p-4 mb-4">
                <h3 className="mb-3">Current Plan Overview</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 'bold' }}>PLAN NAME</p>
                        <p style={{ fontSize: '18px', fontWeight: '600', color: isPremium ? 'var(--accent-color)' : 'var(--text-primary)' }}>{planDetails.name}</p>
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 'bold' }}>STATUS</p>
                        <span style={{
                            background: planDetails.status === 'Active' ? 'var(--success-color)' : 'var(--error-color)',
                            color: 'white',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            fontWeight: 'bold'
                        }}>
                            {planDetails.status}
                        </span>
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 'bold' }}>PRICING</p>
                        <p>{planDetails.price}</p>
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 'bold' }}>START DATE</p>
                        <p>{planDetails.startDate}</p>
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 'bold' }}>{isPremium ? 'RENEWAL DATE' : 'EXPIRY DATE'}</p>
                        <p>{planDetails.renewalDate}</p>
                    </div>
                </div>
            </div>

            {/* Billing Information */}
            <div className="card p-4 mb-4">
                <h3 className="mb-3">Billing Information</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 'bold' }}>PAYMENT METHOD</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {isPremium && <span style={{ fontSize: '20px' }}>UPI</span>}
                            <p>{billingInfo.method}</p>
                        </div>
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 'bold' }}>LAST PAYMENT</p>
                        <p>{billingInfo.lastPayment}</p>
                    </div>
                    <div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 'bold' }}>NEXT BILLING</p>
                        <p>{billingInfo.nextBilling}</p>
                    </div>
                </div>
            </div>

            {/* Billing History */}
            <div className="card p-4 mb-4">
                <h3 className="mb-3">Billing History</h3>
                {invoices.length > 0 ? (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                                    <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '14px' }}>INVOICE ID</th>
                                    <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '14px' }}>DATE</th>
                                    <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '14px' }}>AMOUNT</th>
                                    <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '14px' }}>STATUS</th>
                                    <th style={{ padding: '12px', color: 'var(--text-secondary)', fontSize: '14px' }}>ACTION</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map((inv) => (
                                    <tr key={inv.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '12px', fontWeight: '500' }}>{inv.id}</td>
                                        <td style={{ padding: '12px' }}>{inv.date}</td>
                                        <td style={{ padding: '12px' }}>{inv.amount}</td>
                                        <td style={{ padding: '12px' }}>
                                            <span style={{ color: 'var(--success-color)', fontWeight: 'bold' }}>{inv.status}</span>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            <button
                                                style={{
                                                    background: 'transparent',
                                                    border: '1px solid var(--border-color)',
                                                    padding: '4px 12px',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    color: 'var(--text-primary)'
                                                }}
                                                onClick={() => alert(`Downloading Invoice ${inv.id}...`)}
                                            >
                                                Download
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>No billing history available.</p>
                )}
            </div>

            {/* Plan Actions */}
            <div className="card p-4">
                <h3 className="mb-3">Select a Plan</h3>

                {!isPremium ? (
                    <div>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: '20px',
                            marginBottom: '30px'
                        }}>
                            {plans.map((plan) => (
                                <div
                                    key={plan.id}
                                    onClick={() => setSelectedPlan(plan)}
                                    style={{
                                        border: selectedPlan?.id === plan.id
                                            ? '2px solid var(--accent-color)'
                                            : '1px solid var(--border-color)',
                                        borderRadius: '12px',
                                        padding: '20px',
                                        cursor: 'pointer',
                                        background: selectedPlan?.id === plan.id
                                            ? 'rgba(89, 17, 223, 0.05)'
                                            : 'var(--card-bg)',
                                        transition: 'all 0.2s ease',
                                        position: 'relative'
                                    }}
                                >
                                    {plan.id === '1year' && (
                                        <div style={{
                                            position: 'absolute',
                                            top: '-10px',
                                            right: '10px',
                                            background: 'var(--success-color)',
                                            color: 'white',
                                            fontSize: '10px',
                                            padding: '2px 8px',
                                            borderRadius: '10px',
                                            fontWeight: 'bold'
                                        }}>
                                            BEST VALUE
                                        </div>
                                    )}
                                    <h4 style={{ margin: '0 0 10px 0', fontSize: '18px' }}>{plan.name}</h4>
                                    <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '10px' }}>
                                        <span style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--accent-color)' }}>₹{plan.price}</span>
                                        <span style={{ fontSize: '14px', color: 'var(--text-secondary)', marginLeft: '4px' }}>/ {plan.duration}</span>
                                    </div>

                                    {plan.limit !== 'Unlimited' && (
                                        <div style={{
                                            marginTop: '10px',
                                            padding: '8px',
                                            background: 'rgba(255, 0, 0, 0.1)',
                                            color: 'var(--error-color)',
                                            borderRadius: '6px',
                                            fontSize: '12px',
                                            fontWeight: 'bold',
                                            textAlign: 'center'
                                        }}>
                                            ⚠️ {plan.limit}
                                        </div>
                                    )}

                                    <ul style={{
                                        listStyle: 'none',
                                        padding: 0,
                                        marginTop: '15px',
                                        fontSize: '13px',
                                        color: 'var(--text-secondary)'
                                    }}>
                                        <li style={{ marginBottom: '5px' }}>✓ Access all Premium Tools</li>
                                        <li style={{ marginBottom: '5px' }}>✓ Remove Background</li>
                                        <li style={{ marginBottom: '5px' }}>✓ Watermark & Blur Face</li>
                                        <li>{plan.limit === 'Unlimited' ? '✓ Unlimited Usage' : '✓ 10 Images / File'}</li>
                                    </ul>
                                </div>
                            ))}
                        </div>

                        <div style={{ textAlign: 'center' }}>
                            <button
                                className="btn-primary"
                                onClick={handlePurchase}
                                disabled={!selectedPlan || isActivating}
                                style={{
                                    padding: '15px 40px',
                                    fontSize: '18px',
                                    opacity: (selectedPlan && !isActivating) ? 1 : 0.5,
                                    cursor: (selectedPlan && !isActivating) ? 'pointer' : 'not-allowed'
                                }}
                            >
                                {isActivating ? 'Activating...' : (selectedPlan ? `Activate ${selectedPlan.name} - Proceed` : 'Select a Plan to Continue')}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                        <p style={{ fontSize: '18px', marginBottom: '20px' }}>You are currently on the <strong style={{ color: 'var(--accent-color)' }}>Premium Plan</strong>.</p>
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
                            <button
                                onClick={() => alert('Downgrade option coming soon')}
                                style={{
                                    padding: '10px 20px',
                                    background: 'var(--bg-secondary)',
                                    border: '1px solid var(--border-color)',
                                    color: 'var(--text-primary)',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                Change Plan
                            </button>
                            <button
                                onClick={handleCancel}
                                style={{
                                    padding: '10px 20px',
                                    background: 'transparent',
                                    border: '1px solid var(--error-color)',
                                    color: 'var(--error-color)',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel Subscription
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div style={{ marginTop: '30px', textAlign: 'center' }}>
                <button
                    onClick={() => navigate('/profile')}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', textDecoration: 'underline' }}
                >
                    &larr; Back to Profile
                </button>
            </div>
        </div>
    );
};

export default SubscriptionPage;

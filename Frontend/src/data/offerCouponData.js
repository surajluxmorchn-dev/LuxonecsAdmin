const offers = [
    ['Weekend Sale', 'WKND10', 'Percentage', 10, '2026-10-01', '2026-10-31', 'Active'],
    ['Festival Special', 'FEST20', 'Percentage', 30, '2026-10-15', '2026-10-18', 'Active'],
    ['Referral Bonus', 'REF30', 'Percentage', 20, '2026-10-10', '2026-10-18', 'Scheduled'],
    ['Diwali Special', 'DIWALI25', 'Flat Amount', 100, '2026-11-01', '2026-11-08', 'Inactive'],
    ['Christmas Flash', 'XMAS15', 'Percentage', 15, '2026-12-15', '2026-12-25', 'Scheduled']
].map(([title, code, type, value, start, end, status], i) => ({ id: i + 1, kind: 'Offers', title, code, type, value, start, end, status }));

const additionalOffers = [
    ['Winter Clearance', 'WINTER30', 'Flat Amount', 30, '2026-12-05', '2026-12-15', 'Scheduled'],
    ['New Year Kickoff', 'NEWYEAR15', 'Percentage', 15, '2027-01-01', '2027-01-07', 'Scheduled'],
    ['Loyalty Appreciation', 'LOYALTYOFFER10', 'Percentage', 10, '2026-12-01', '2027-03-31', 'Active'],
    ['Spring Preview', 'SPRING25', 'Percentage', 25, '2027-03-01', '2027-03-15', 'Scheduled'],
    ['Summer Kickoff', 'SUMMER20', 'Percentage', 20, '2027-06-01', '2027-06-14', 'Scheduled'],
    ['Flash Deal', 'FLASH40', 'Percentage', 40, '2026-12-10', '2026-12-12', 'Scheduled'],
    ['Clearance Event', 'CLEARANCE15', 'Flat Amount', 15, '2026-12-01', '2026-12-20', 'Active'],
    ['Member Bonus', 'MEMBERBONUS', 'Percentage', 12, '2026-12-01', '2027-01-31', 'Active'],
    ['Festive Treat', 'FESTIVE10', 'Percentage', 10, '2026-12-18', '2026-12-31', 'Scheduled'],
    ['Back to School', 'BACK2SCHOOL', 'Flat Amount', 25, '2027-08-01', '2027-08-31', 'Scheduled'],
    ['Autumn Savings', 'AUTUMN20', 'Percentage', 20, '2027-09-01', '2027-09-30', 'Scheduled'],
    ['Birthday Special', 'BIRTHDAY15', 'Percentage', 15, '2026-12-01', '2027-12-31', 'Active'],
    ['Thank You Offer', 'THANKYOU10', 'Flat Amount', 10, '2026-12-01', '2027-02-28', 'Active'],
    ['Product Launch', 'LAUNCH25', 'Percentage', 25, '2027-01-15', '2027-01-31', 'Scheduled'],
    ['Early Bird Deal', 'EARLYBIRD20', 'Percentage', 20, '2027-02-01', '2027-02-14', 'Scheduled']
].map(([title, code, type, value, start, end, status], i) => ({
    id: i + 11,
    kind: 'Offers',
    title,
    code,
    type,
    value,
    start,
    end,
    status
}));

const coupons = [
    {
        id: 6,
        kind: 'Coupons',
        title: 'Welcome Coupon',
        code: 'WELCOME10', 
        type: 'Percentage',
        value: 10,
        start: '2026-12-01',
        end: '2026-12-31', 
        status: 'Active'
    },
    { 
        id: 7,
        kind: 'Coupons', 
        title: 'Holiday Special', 
        code: 'HOLIDAY25', 
        type: 'Percentage', 
        value: 25, 
        start: '2026-12-20', 
        end: '2026-12-31', 
        status: 'Scheduled' 
    },
    { 
        id: 8, 
        kind: 'Coupons',
        title: 'Flat Discount', 
        code: 'FLAT100', 
        type: 'Flat Amount', 
        value: 100, 
        start: '2026-11-01', 
        end: '2026-11-30', 
        status: 'Inactive' 
    },
    {
        id: 9,
        kind: 'Coupons',
        title: 'New Year Deal',
        code: 'NEWYEAR20',
        type: 'Percentage',
        value: 20,
        start: '2026-12-28',
        end: '2027-01-05',
        status: 'Scheduled'
    },
    {
        id: 10,
        kind: 'Coupons',
        title: 'Loyalty Reward',
        code: 'LOYALTY50',
        type: 'Flat Amount',
        value: 50,
        start: '2026-12-01',
        end: '2027-01-31',
        status: 'Active'
    }
];

const additionalCoupons = [
    ['Weekend Coupon', 'WEEKEND15', 'Percentage', 15, '2026-12-05', '2026-12-31', 'Active'],
    ['Birthday Reward', 'BDAY20', 'Percentage', 20, '2026-12-01', '2027-12-01', 'Active'],
    ['Member Credit', 'MEMBER75', 'Flat Amount', 75, '2026-12-02', '2027-01-31', 'Active'],
    ['First Order Coupon', 'FIRSTORDER25', 'Percentage', 25, '2026-12-01', '2027-02-28', 'Active'],
    ['Winter Bonus', 'WINTER10', 'Percentage', 10, '2026-12-10', '2027-01-10', 'Scheduled'],
    ['Flash Coupon', 'FLASH10', 'Percentage', 10, '2026-12-08', '2026-12-10', 'Scheduled'],
    ['Summer Treat', 'SUMMER30', 'Percentage', 30, '2027-06-01', '2027-06-30', 'Scheduled'],
    ['Festive Coupon', 'FESTIVE5', 'Flat Amount', 5, '2026-12-20', '2027-01-02', 'Scheduled'],
    ['Repeat Customer', 'REPEAT15', 'Percentage', 15, '2026-12-01', '2027-03-31', 'Active'],
    ['App Exclusive', 'APPONLY20', 'Percentage', 20, '2026-12-01', '2027-01-31', 'Active'],
    ['Referral Coupon', 'REFERRAL10', 'Percentage', 10, '2026-12-01', '2027-06-30', 'Active'],
    ['VIP Reward', 'VIP100', 'Flat Amount', 100, '2026-12-01', '2027-12-31', 'Active'],
    ['Clearance Coupon', 'CLEAR20', 'Percentage', 20, '2026-12-12', '2026-12-22', 'Scheduled'],
    ['Spring Coupon', 'SPRING10', 'Percentage', 10, '2027-03-01', '2027-03-31', 'Scheduled'],
    ['Loyalty Coupon', 'LOYALTY25', 'Flat Amount', 25, '2026-12-01', '2027-06-30', 'Active']
].map(([title, code, type, value, start, end, status], i) => ({
    id: i + 26,
    kind: 'Coupons',
    title,
    code,
    type,
    value,
    start,
    end,
    status
}));

export const initial = [...offers, ...additionalOffers, ...coupons, ...additionalCoupons];

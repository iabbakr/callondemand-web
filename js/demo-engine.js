/**
 * Call on Demand — Client-Side Seeded Preview Engine
 * Mirrors all 12 backend modules in localStorage so the deployed Vercel web app
 * works 100% standalone for team review, and switches cleanly to the live backend
 * as soon as DEMO_MODE=false is configured.
 */
window.CODDemoEngine = (function () {
  const STORAGE_KEY = 'cod_demo_db_v1';

  const BANKS = [
    { code: '044', name: 'Access Bank' },
    { code: '058', name: 'Guaranty Trust Bank' },
    { code: '057', name: 'Zenith Bank' },
    { code: '011', name: 'First Bank of Nigeria' },
    { code: '033', name: 'United Bank for Africa' },
    { code: '070', name: 'Fidelity Bank' },
    { code: '214', name: 'First City Monument Bank' },
    { code: '232', name: 'Sterling Bank' },
    { code: '035', name: 'Wema Bank' },
    { code: '999992', name: 'OPay Digital Services' },
    { code: '999991', name: 'PalmPay' },
    { code: '50211', name: 'Kuda Bank' },
    { code: '50515', name: 'Moniepoint MFB' },
    { code: '305', name: 'Jaiz Bank' },
  ];

  const VAS_BILLERS = [
    { code: 'MTN', name: 'MTN Nigeria', category: 'TELCO' },
    { code: 'AIRTEL', name: 'Airtel Nigeria', category: 'TELCO' },
    { code: 'GLO', name: 'Globacom (Glo)', category: 'TELCO' },
    { code: '9MOBILE', name: '9mobile', category: 'TELCO' },
  ];

  const VAS_PRODUCTS = {
    MTN: [
      { productCode: 'MTN-AIRTIME', name: 'MTN VTU Airtime', category: 'AIRTIME', amount: 0, flexibleAmount: true, validity: 'Instant' },
      { productCode: 'MTN-DATA-500MB', name: 'MTN 500MB SME Data', category: 'DATA', amount: 180, validity: '30 Days' },
      { productCode: 'MTN-DATA-1GB', name: 'MTN 1GB Monthly Data', category: 'DATA', amount: 350, validity: '30 Days' },
      { productCode: 'MTN-DATA-2GB', name: 'MTN 2GB Monthly Data', category: 'DATA', amount: 700, validity: '30 Days' },
      { productCode: 'MTN-DATA-5GB', name: 'MTN 5GB Monthly Data', category: 'DATA', amount: 1650, validity: '30 Days' },
      { productCode: 'MTN-DATA-10GB', name: 'MTN 10GB Super Data', category: 'DATA', amount: 3200, validity: '30 Days' },
    ],
    AIRTEL: [
      { productCode: 'AIRTEL-AIRTIME', name: 'Airtel VTU Airtime', category: 'AIRTIME', amount: 0, flexibleAmount: true, validity: 'Instant' },
      { productCode: 'AIRTEL-DATA-1GB', name: 'Airtel 1GB Corporate Data', category: 'DATA', amount: 340, validity: '30 Days' },
      { productCode: 'AIRTEL-DATA-2GB', name: 'Airtel 2GB Corporate Data', category: 'DATA', amount: 680, validity: '30 Days' },
      { productCode: 'AIRTEL-DATA-5GB', name: 'Airtel 5GB Monthly Data', category: 'DATA', amount: 1700, validity: '30 Days' },
    ],
    GLO: [
      { productCode: 'GLO-AIRTIME', name: 'Glo VTU Airtime', category: 'AIRTIME', amount: 0, flexibleAmount: true, validity: 'Instant' },
      { productCode: 'GLO-DATA-1GB', name: 'Glo 1GB Corporate Data', category: 'DATA', amount: 320, validity: '30 Days' },
      { productCode: 'GLO-DATA-3GB', name: 'Glo 3GB Monthly Data', category: 'DATA', amount: 950, validity: '30 Days' },
    ],
    '9MOBILE': [
      { productCode: '9MOB-AIRTIME', name: '9mobile VTU Airtime', category: 'AIRTIME', amount: 0, flexibleAmount: true, validity: 'Instant' },
      { productCode: '9MOB-DATA-1GB', name: '9mobile 1GB Data Plan', category: 'DATA', amount: 300, validity: '30 Days' },
      { productCode: '9MOB-DATA-4GB', name: '9mobile 4.5GB Monthly Plan', category: 'DATA', amount: 1400, validity: '30 Days' },
    ],
  };

  const STATUS_LABELS = {
    pending: 'Pending Dispatch',
    assigned: 'Operator Assigned',
    collected: 'Picked Up / Collected',
    at_facility: 'Processing at Laundry Facility',
    in_transit: 'Out for Delivery / In Transit',
    delivered: 'Delivered / Completed',
    cancelled: 'Cancelled',
  };

  function gid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function createSeed() {
    const now = new Date().toISOString();
    const hourAgo = new Date(Date.now() - 3600000).toISOString();
    const future30 = new Date(Date.now() + 30 * 86400000).toISOString();
    const future60 = new Date(Date.now() + 60 * 86400000).toISOString();

    return {
      users: [
        {
          id: 'usr_admin_001',
          walletId: 'COD-ADMIN1',
          fullName: 'Abubakar Altamam',
          email: 'admin@callondemandbiz.com',
          phone: '08030001000',
          role: 'admin',
          state: 'Abuja (FCT)',
          city: 'Wuse II',
          address: 'Plot 42 Aminu Kano Crescent, Wuse II, Abuja',
          verified: true,
          profileCompleted: true,
          bankVerified: true,
          bankAccount: { bankCode: '058', bankName: 'Guaranty Trust Bank', accountNumber: '0123456789', accountName: 'ABUBAKAR ALTAMAM', matchScore: 100, verifiedAt: now },
          balance: 2500000,
          password: 'Admin@123',
          walletPin: '1234',
          createdAt: now,
        },
        {
          id: 'usr_cust_001',
          walletId: 'COD-884210',
          fullName: 'Sanusi Ibrahim',
          email: 'customer@callondemandbiz.com',
          phone: '08091234567',
          role: 'customer',
          state: 'Lagos',
          city: 'Victoria Island',
          address: '14 Adeola Odeku Street, Victoria Island, Lagos',
          verified: true,
          profileCompleted: true,
          bankVerified: true,
          bankAccount: { bankCode: '044', bankName: 'Access Bank', accountNumber: '0044556677', accountName: 'SANUSI IBRAHIM', matchScore: 100, verifiedAt: now },
          balance: 185000,
          password: 'Customer@123',
          walletPin: '1234',
          createdAt: now,
        },
        {
          id: 'usr_cust_002',
          walletId: 'COD-559102',
          fullName: 'Amina Yusuf',
          email: 'amina@callondemandbiz.com',
          phone: '08052223344',
          role: 'customer',
          state: 'Abuja (FCT)',
          city: 'Garki',
          address: '8 Tafawa Balewa Way, Garki, Abuja',
          verified: true,
          profileCompleted: true,
          bankVerified: false,
          bankAccount: null,
          balance: 45000,
          password: 'Customer@123',
          walletPin: '1234',
          createdAt: now,
        },
        {
          id: 'usr_oper_001',
          walletId: 'COD-OPR001',
          fullName: 'Musa Dangulbi',
          email: 'operator@callondemandbiz.com',
          phone: '08067778899',
          role: 'operator',
          state: 'Lagos',
          city: 'Ikeja',
          address: '22 Allen Avenue, Ikeja, Lagos',
          verified: true,
          profileCompleted: true,
          bankVerified: true,
          bankAccount: { bankCode: '057', bankName: 'Zenith Bank', accountNumber: '2011223344', accountName: 'MUSA DANGULBI', matchScore: 100, verifiedAt: now },
          vehicleType: 'Dispatch Bike',
          operatorAvailable: true,
          completedTasks: 24,
          ratingAverage: 4.9,
          balance: 62500,
          password: 'Operator@123',
          walletPin: '1234',
          createdAt: now,
        },
        {
          id: 'usr_oper_002',
          walletId: 'COD-OPR002',
          fullName: 'Chidi Okafor',
          email: 'chidi.operator@callondemandbiz.com',
          phone: '08078889900',
          role: 'operator',
          state: 'Abuja (FCT)',
          city: 'Wuse',
          address: '10 Adetokunbo Ademola Crescent, Wuse, Abuja',
          verified: true,
          profileCompleted: true,
          bankVerified: true,
          bankAccount: { bankCode: '033', bankName: 'United Bank for Africa', accountNumber: '2199887766', accountName: 'CHIDI OKAFOR', matchScore: 100, verifiedAt: now },
          vehicleType: 'Delivery Van',
          operatorAvailable: true,
          completedTasks: 17,
          ratingAverage: 4.8,
          balance: 48000,
          password: 'Operator@123',
          walletPin: '1234',
          createdAt: now,
        },
      ],
      foodMenu: [
        { id: 'food_001', name: 'Smoky Party Jollof Rice & Grilled Chicken', category: 'Rice & Grills', vendor: 'CallOnDemand Kitchen', description: 'Firewood smoky Jollof rice served with spiced grilled quarter chicken, fried dodo, and coleslaw.', price: 4500, prepTimeMins: 25, available: true, subscriptionEligible: true, imageEmoji: '🍛', createdAt: now },
        { id: 'food_002', name: 'Pounded Yam & Egusi Royale', category: 'Swallow & Soups', vendor: 'Mama Put Express', description: 'Smooth pounded yam paired with rich melon seed soup loaded with assorted beef and stockfish.', price: 5500, prepTimeMins: 30, available: true, subscriptionEligible: true, imageEmoji: '🍲', createdAt: now },
        { id: 'food_003', name: 'Suya & Shawarma Combo Box', category: 'Grills & Fast Food', vendor: 'Northern Flame Grill', description: 'Double-sausage chicken shawarma paired with spicy beef suya, yaji spice, and chilled zobo drink.', price: 6200, prepTimeMins: 20, available: true, subscriptionEligible: true, imageEmoji: '🌯', createdAt: now },
        { id: 'food_004', name: 'Healthy Executive Salad & Fruit Bowl', category: 'Healthy & Fit', vendor: 'FreshBite Hub', description: 'Grilled chicken breast, avocado, crisp greens, cherry tomatoes, honey mustard & seasonal fruit cup.', price: 4800, prepTimeMins: 15, available: true, subscriptionEligible: true, imageEmoji: '🥗', createdAt: now },
      ],
      laundryServices: [
        { id: 'lnd_001', name: 'Wash, Iron & Fold (Per Outfit)', category: 'Everyday Wear', description: 'Gentle machine wash, stain treatment, steam pressing, and crisp folding.', price: 1200, unit: 'outfit', turnaroundHours: 24, available: true, createdAt: now },
        { id: 'lnd_002', name: 'Executive Native / Agbada Dry Cleaning', category: 'Traditional & Formal', description: 'Specialized starching, dry cleaning, and hand-finishing for Agbada, Kaftan, or Senator wear.', price: 3500, unit: 'set', turnaroundHours: 48, available: true, createdAt: now },
        { id: 'lnd_003', name: '2-Piece Suit Dry Cleaning', category: 'Traditional & Formal', description: 'Eco-solvent dry clean, lapel shaping, and protective garment bag delivery.', price: 4000, unit: 'suit', turnaroundHours: 48, available: true, createdAt: now },
        { id: 'lnd_004', name: 'Duvet & Bedspread Deep Clean', category: 'Home & Bedding', description: 'Sanitizing deep wash and sun-fresh drying for king/queen duvets and bed linens.', price: 5500, unit: 'piece', turnaroundHours: 48, available: true, createdAt: now },
      ],
      shopItems: [
        { id: 'shp_001', name: 'Oraimo 20,000mAh Fast Power Bank', category: 'Electronics', description: '22.5W fast charging dual-USB + Type-C power bank with LED indicator.', price: 24500, stock: 32, available: true, imageEmoji: '🔋', createdAt: now },
        { id: 'shp_002', name: 'Family Grocery Essentials Hamper', category: 'Groceries', description: '5kg Parboiled Rice, 2L Vegetable Oil, Tomato Paste pack, Indomie carton & Seasoning cubes.', price: 32000, stock: 18, available: true, imageEmoji: '🛒', createdAt: now },
        { id: 'shp_003', name: 'Smart Rechargeable Standing Fan (16")', category: 'Home Appliances', description: '16-inch AC/DC solar-ready rechargeable fan with USB port and 12-hour battery.', price: 58000, stock: 12, available: true, imageEmoji: '💨', createdAt: now },
        { id: 'shp_004', name: 'Organic Honey & Dates Wellness Pack', category: 'Health & Pantry', description: '1L raw northern forest honey + 1kg premium Medjool dates.', price: 11500, stock: 45, available: true, imageEmoji: '🍯', createdAt: now },
      ],
      campaigns: [
        {
          id: 'cmp_001',
          title: 'Solar Mini-Grid for Rural Primary Schools',
          category: 'Clean Energy & Education',
          description: 'Installing 5kVA solar power systems across 4 community primary schools in Northern Nigeria.',
          targetAmount: 2500000,
          raisedAmount: 1420000,
          contributorsCount: 19,
          deadline: future60,
          status: 'active',
          updates: [{ id: 'upd_001', message: 'Site survey completed for the first two schools! Inverter procurement begins next week.', createdAt: hourAgo, authorName: 'Abubakar Altamam' }],
          createdAt: now,
        },
        {
          id: 'cmp_002',
          title: 'Clean Borehole Water Initiative — Phase 2',
          category: 'Community Health',
          description: 'Drilling motorized clean water boreholes serving 1,200 households with clean drinking water.',
          targetAmount: 1500000,
          raisedAmount: 890000,
          contributorsCount: 14,
          deadline: future30,
          status: 'active',
          updates: [{ id: 'upd_002', message: 'Hydrogeological survey confirmed high-yield water table at 65m depth.', createdAt: hourAgo, authorName: 'Abubakar Altamam' }],
          createdAt: now,
        },
      ],
      investmentPlans: [
        { id: 'invp_001', name: 'Naira Flex Treasury Plan', category: 'Fixed Income', roiPercent: 18, durationDays: 90, minAmount: 10000, maxAmount: 5000000, riskLevel: 'Low', payoutFrequency: 'At Maturity', description: 'Capital-protected short-term Naira treasury plan with 18% annualized return.', active: true, createdAt: now },
        { id: 'invp_002', name: 'Logistics Fleet Expansion Pool', category: 'Asset-Backed', roiPercent: 26, durationDays: 180, minAmount: 25000, maxAmount: 10000000, riskLevel: 'Moderate', payoutFrequency: 'Monthly / Maturity', description: 'Co-invest in Call on Demand delivery bikes & vans earning commercial logistics yield.', active: true, createdAt: now },
        { id: 'invp_003', name: 'Agro-Supply Chain Harvest Note', category: 'Agriculture', roiPercent: 30, durationDays: 270, minAmount: 50000, maxAmount: 15000000, riskLevel: 'Moderate', payoutFrequency: 'At Maturity', description: 'Insured dry-season agro-commodity trade financing with verified off-takers.', active: true, createdAt: now },
      ],
      // Pre-seeded live activity so reviewers see rich synced data across all 3 portals immediately!
      foodOrders: [
        {
          id: 'ford_seed_01',
          customerId: 'usr_cust_001',
          customerName: 'Sanusi Ibrahim',
          customerPhone: '08091234567',
          items: [{ menuItemId: 'food_001', name: 'Smoky Party Jollof Rice & Grilled Chicken', vendor: 'CallOnDemand Kitchen', unitPrice: 4500, quantity: 2, lineTotal: 9000 }],
          subtotal: 9000,
          deliveryFee: 1000,
          totalAmount: 10000,
          deliveryAddress: '14 Adeola Odeku Street, Victoria Island, Lagos',
          deliveryState: 'Lagos',
          status: 'in_transit',
          deliveryStatus: 'in_transit',
          logisticsId: 'log_seed_01',
          trackingCode: 'LOG-842910',
          operatorId: 'usr_oper_001',
          operatorName: 'Musa Dangulbi',
          rating: null,
          feedback: null,
          createdAt: hourAgo,
        },
      ],
      foodSubscriptions: [
        {
          id: 'fsub_seed_01',
          customerId: 'usr_cust_001',
          customerName: 'Sanusi Ibrahim',
          menuItemId: 'food_004',
          menuItemName: 'Healthy Executive Salad & Fruit Bowl',
          vendor: 'FreshBite Hub',
          quantity: 1,
          unitPrice: 4800,
          cycleAmount: 5600,
          frequency: 'weekdays',
          preferredTime: '13:00',
          deliveryAddress: '14 Adeola Odeku Street, Victoria Island, Lagos',
          deliveryState: 'Lagos',
          status: 'active',
          deliveriesCompleted: 3,
          nextDeliveryDate: future30,
          createdAt: hourAgo,
        },
      ],
      laundryOrders: [
        {
          id: 'lord_seed_01',
          customerId: 'usr_cust_001',
          customerName: 'Sanusi Ibrahim',
          customerPhone: '08091234567',
          items: [{ serviceId: 'lnd_002', name: 'Executive Native / Agbada Dry Cleaning', unit: 'set', unitPrice: 3500, quantity: 2, lineTotal: 7000 }],
          subtotal: 7000,
          collectionDeliveryFee: 1500,
          totalAmount: 8500,
          pickupAddress: '14 Adeola Odeku Street, Victoria Island, Lagos',
          deliveryAddress: '14 Adeola Odeku Street, Victoria Island, Lagos',
          state: 'Lagos',
          notes: 'Light starch on white Agbada',
          status: 'awaiting_approval',
          approvalNote: '',
          deliveryStatus: 'not_dispatched',
          paid: false,
          logisticsId: null,
          trackingCode: null,
          rating: null,
          feedback: null,
          createdAt: hourAgo,
        },
      ],
      shopOrders: [],
      logisticsRequests: [
        {
          id: 'log_seed_01',
          trackingCode: 'LOG-842910',
          sourceService: 'food',
          sourceOrderId: 'ford_seed_01',
          customerId: 'usr_cust_001',
          customerName: 'Sanusi Ibrahim',
          customerPhone: '08091234567',
          deliveryScope: 'intra-state',
          taskType: 'delivery',
          pickupLocation: 'CallOnDemand Kitchen, Lagos',
          dropoffLocation: '14 Adeola Odeku Street, Victoria Island, Lagos',
          pickupState: 'Lagos',
          dropoffState: 'Lagos',
          packageSummary: 'Food: 2x Smoky Party Jollof Rice & Grilled Chicken',
          deliveryFee: 1000,
          operatorId: 'usr_oper_001',
          operatorName: 'Musa Dangulbi',
          status: 'in_transit',
          timeline: [
            { status: 'assigned', label: 'Operator Assigned', note: 'Auto-assigned to Musa Dangulbi.', at: hourAgo },
            { status: 'in_transit', label: 'Out for Delivery / In Transit', note: 'Picked up hot from kitchen and en route.', at: now },
          ],
          rating: null,
          feedback: null,
          createdAt: hourAgo,
        },
      ],
      contributions: [],
      investments: [
        {
          id: 'inv_seed_01',
          userId: 'usr_cust_001',
          investorName: 'Sanusi Ibrahim',
          planId: 'invp_001',
          planName: 'Naira Flex Treasury Plan',
          category: 'Fixed Income',
          roiPercent: 18,
          durationDays: 90,
          principal: 50000,
          expectedProfit: 2219,
          maturityValue: 52219,
          payoutFrequency: 'At Maturity',
          startDate: hourAgo,
          maturityDate: future60,
          status: 'active',
          paidOutAt: null,
          createdAt: hourAgo,
        },
      ],
      errands: [],
      securityTokens: [],
      transactions: [
        {
          id: 'txn_seed_01',
          reference: 'COD-FUND-SEED01',
          receiptNumber: 'RCP-20261229-A1B2C3',
          userId: 'usr_cust_001',
          userName: 'Sanusi Ibrahim',
          amount: 195000,
          type: 'credit',
          category: 'wallet_fund',
          description: 'Wallet Deposit via Monnify',
          status: 'success',
          counterparty: 'Monnify Checkout',
          balanceAfter: 195000,
          createdAt: hourAgo,
        },
        {
          id: 'txn_seed_02',
          reference: 'COD-FOOD-SEED02',
          receiptNumber: 'RCP-20261229-D4E5F6',
          userId: 'usr_cust_001',
          userName: 'Sanusi Ibrahim',
          amount: 10000,
          type: 'debit',
          category: 'food_order',
          description: 'Food Order: 2x Smoky Party Jollof Rice & Grilled Chicken',
          status: 'success',
          counterparty: 'Call on Demand Food',
          securityTokenId: 'sec_seed_verified',
          balanceAfter: 185000,
          createdAt: hourAgo,
        },
      ],
      receipts: [
        {
          id: 'rcp_seed_01',
          receiptNumber: 'RCP-20261229-A1B2C3',
          transactionId: 'txn_seed_01',
          reference: 'COD-FUND-SEED01',
          userId: 'usr_cust_001',
          customerName: 'Sanusi Ibrahim',
          customerEmail: 'customer@callondemandbiz.com',
          customerPhone: '08091234567',
          walletId: 'COD-884210',
          amount: 195000,
          currency: 'NGN',
          type: 'credit',
          category: 'wallet_fund',
          description: 'Wallet Deposit via Monnify',
          counterparty: 'Monnify Checkout',
          status: 'success',
          balanceAfter: 195000,
          securityValidated: true,
          securityTokenRef: 'MONNIFY_VERIFIED',
          issuedAt: hourAgo,
        },
        {
          id: 'rcp_seed_02',
          receiptNumber: 'RCP-20261229-D4E5F6',
          transactionId: 'txn_seed_02',
          reference: 'COD-FOOD-SEED02',
          userId: 'usr_cust_001',
          customerName: 'Sanusi Ibrahim',
          customerEmail: 'customer@callondemandbiz.com',
          customerPhone: '08091234567',
          walletId: 'COD-884210',
          amount: 10000,
          currency: 'NGN',
          type: 'debit',
          category: 'food_order',
          description: 'Food Order: 2x Smoky Party Jollof Rice & Grilled Chicken',
          counterparty: 'Call on Demand Food',
          status: 'success',
          balanceAfter: 185000,
          securityValidated: true,
          securityTokenRef: 'sec_seed_verified',
          issuedAt: hourAgo,
        },
      ],
      notifications: [
        {
          id: 'ntf_seed_01',
          userId: 'usr_cust_001',
          title: 'Delivery Update (LOG-842910): Out for Delivery',
          body: '2x Smoky Party Jollof Rice & Grilled Chicken is en route with Operator Musa Dangulbi.',
          type: 'delivery_update',
          read: false,
          createdAt: now,
        },
        {
          id: 'ntf_seed_02',
          userId: 'usr_admin_001',
          title: 'Pending Laundry Approval Request',
          body: 'Sanusi Ibrahim requested Executive Native/Agbada Dry Cleaning (₦8,500). Review in Laundry & Approvals.',
          type: 'laundry_approval',
          read: false,
          createdAt: hourAgo,
        },
      ],
      smsLogs: [
        {
          id: 'sms_seed_01',
          userId: 'usr_cust_001',
          phone: '08091234567',
          message: 'Call on Demand (LOG-842910): Your food order is Out for Delivery. Operator: Musa Dangulbi.',
          provider: 'preview_simulator',
          status: 'delivered',
          createdAt: now,
        },
      ],
      pushLogs: [
        {
          id: 'push_seed_01',
          recipientIds: ['usr_cust_001'],
          recipientCount: 1,
          title: 'Delivery Update (LOG-842910)',
          body: 'Your food order is out for delivery!',
          type: 'delivery_update',
          createdAt: now,
        },
      ],
    };
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const seeded = createSeed();
    saveDB(seeded);
    return seeded;
  }

  function saveDB(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {}
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    saveDB(createSeed());
  }

  function sanitizeUser(u) {
    if (!u) return null;
    const { password, walletPin, otpCode, ...safe } = u;
    return { ...safe, hasWalletPin: Boolean(walletPin), hasPassword: Boolean(password) };
  }

  function httpErr(status, message) {
    const err = new Error(message);
    err.status = status;
    throw err;
  }

  function getAuthUser(db, headers = {}) {
    const auth = headers.Authorization || headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (!token || !token.startsWith('demo_tok_')) httpErr(401, 'Authentication required. Please sign in.');
    const uid = token.replace('demo_tok_', '');
    const user = db.users.find((u) => u.id === uid);
    if (!user) httpErr(401, 'Session expired. Please sign in again.');
    return user;
  }

  function validateSecToken(db, user, headers = {}, body = {}) {
    const raw = headers['X-Security-Token'] || headers['x-security-token'] || body.securityToken;
    if (!raw) httpErr(403, 'Transaction security token required. Please verify your Wallet PIN.');
    const rec = db.securityTokens.find((t) => t.token === raw && t.userId === user.id);
    if (!rec || rec.used) httpErr(403, 'Invalid or already-used security token.');
    rec.used = true;
    return rec;
  }

  function adjustBal(user, delta) {
    const next = Math.round((Number(user.balance || 0) + Number(delta)) * 100) / 100;
    if (next < 0) httpErr(400, 'Insufficient Naira Wallet balance.');
    user.balance = next;
    return next;
  }

  function addNotif(db, userId, { title, body, type = 'general', data = {}, sms = null }) {
    const now = new Date().toISOString();
    const u = db.users.find((x) => x.id === userId);
    db.notifications.unshift({ id: gid('ntf'), userId, title, body, type, data, read: false, createdAt: now });
    db.pushLogs.unshift({ id: gid('push'), recipientIds: [userId], recipientCount: 1, title, body, type, createdAt: now });
    if (sms && u?.phone) {
      db.smsLogs.unshift({ id: gid('sms'), userId, phone: u.phone, message: sms, provider: 'preview_simulator', status: 'delivered', createdAt: now });
    }
  }

  function recordReceipt(db, user, { amount, type, category, description, counterparty = 'Call on Demand', securityTokenId = null, reference = null }) {
    const now = new Date().toISOString();
    const ref = reference || `COD-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    const rcpNo = `RCP-${now.slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const txn = {
      id: gid('txn'), reference: ref, receiptNumber: rcpNo, userId: user.id, userName: user.fullName,
      amount: Number(amount), type, category, description, status: 'success', counterparty,
      securityTokenId, balanceAfter: user.balance, createdAt: now,
    };
    const receipt = {
      id: gid('rcp'), receiptNumber: rcpNo, transactionId: txn.id, reference: ref, userId: user.id,
      customerName: user.fullName, customerEmail: user.email, customerPhone: user.phone, walletId: user.walletId,
      amount: Number(amount), currency: 'NGN', type, category, description, counterparty, status: 'success',
      balanceAfter: user.balance, securityValidated: Boolean(securityTokenId),
      securityTokenRef: securityTokenId || 'SYSTEM_VERIFIED', issuedAt: now,
    };
    db.transactions.unshift(txn);
    db.receipts.unshift(receipt);
    const verb = type === 'credit' ? 'Credited' : 'Paid';
    addNotif(db, user.id, {
      title: `Receipt ${rcpNo}: ${verb} ₦${Number(amount).toLocaleString('en-NG')}`,
      body: `${description} — Bal: ₦${user.balance.toLocaleString('en-NG')}`,
      type: 'receipt',
      data: { receiptId: receipt.id },
      sms: `Call on Demand ${verb} NGN ${Number(amount).toLocaleString('en-NG')} (${description}). Receipt: ${rcpNo}.`,
    });
    return { txn, receipt };
  }

  function createLogistics(db, opts) {
    const now = new Date().toISOString();
    const ops = db.users.filter((u) => u.role === 'operator' && u.operatorAvailable !== false);
    const op = opts.autoAssign ? (ops.find((o) => o.state === opts.pickupState) || ops[0] || null) : null;
    const status = op ? 'assigned' : 'pending';
    const task = {
      id: gid('log'),
      trackingCode: `LOG-${String(Date.now()).slice(-6)}`,
      ...opts,
      operatorId: op ? op.id : null,
      operatorName: op ? op.fullName : null,
      status,
      timeline: [{ status, label: STATUS_LABELS[status], note: op ? `Auto-assigned to ${op.fullName}.` : 'Queued for dispatch.', at: now }],
      rating: null,
      feedback: null,
      createdAt: now,
      updatedAt: now,
    };
    db.logisticsRequests.unshift(task);
    if (op) {
      addNotif(db, op.id, {
        title: `New ${opts.sourceService.toUpperCase()} Task (${task.trackingCode})`,
        body: `${opts.packageSummary} → ${opts.dropoffLocation}`,
        type: 'logistics_task',
        sms: `Call on Demand Operator: Task ${task.trackingCode} assigned. Dropoff: ${opts.dropoffLocation}`,
      });
    }
    return task;
  }

  function matchName(a, b) {
    const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z\s]/g, ' ').trim().split(/\s+/).filter((w) => w.length >= 2);
    const pa = norm(a), pb = norm(b);
    if (!pa.length || !pb.length) return { matched: false, score: 0 };
    const hits = pa.filter((t) => pb.some((x) => x === t || x.startsWith(t) || t.startsWith(x))).length;
    const score = Math.min(100, Math.round((hits / Math.min(pa.length, pb.length)) * 100));
    return { matched: score >= 65 && hits >= Math.min(2, Math.min(pa.length, pb.length)), score };
  }

  async function handle(rawPath, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const urlObj = new URL(rawPath, 'http://demo.local');
    const pathname = urlObj.pathname;
    const q = urlObj.searchParams;
    const headers = options.headers || {};
    const body = typeof options.body === 'string' ? JSON.parse(options.body || '{}') : (options.body || {});
    const db = loadDB();
    const now = new Date().toISOString();

    const done = (res) => { saveDB(db); return res; };

    // ── AUTH ───────────────────────────────────────────────
    if (method === 'POST' && pathname === '/api/auth/signin') {
      const key = String(body.identifier || body.email || '').trim().toLowerCase();
      const user = db.users.find((u) => u.email.toLowerCase() === key || u.phone === key);
      if (!user || user.password !== body.password) httpErr(401, 'Invalid credentials.');
      return done({ success: true, token: `demo_tok_${user.id}`, user: sanitizeUser(user) });
    }
    if (method === 'POST' && pathname === '/api/auth/signup') {
      const email = String(body.email || '').trim().toLowerCase();
      if (db.users.some((u) => u.email.toLowerCase() === email || u.phone === body.phone)) {
        httpErr(409, 'Email or phone already registered.');
      }
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      const u = {
        id: gid('usr'), walletId: `COD-${Math.floor(100000 + Math.random() * 900000)}`,
        fullName: body.fullName, email, phone: body.phone, role: body.role || 'customer',
        state: 'Lagos', city: '', address: '', verified: false, profileCompleted: false,
        bankVerified: false, bankAccount: null, balance: 25000, password: null, walletPin: null,
        otpCode: otp, operatorAvailable: body.role === 'operator', vehicleType: 'Dispatch Bike',
        completedTasks: 0, ratingAverage: 5.0, createdAt: now,
      };
      db.users.push(u);
      db.smsLogs.unshift({ id: gid('sms'), userId: u.id, phone: u.phone, message: `Call on Demand verification code: ${otp}`, provider: 'preview_simulator', status: 'delivered', createdAt: now });
      return done({ success: true, message: 'Verification code sent via SMS.', userId: u.id, email: u.email, phone: u.phone, demoOtp: otp });
    }
    if (method === 'POST' && pathname === '/api/auth/resend-otp') {
      const u = db.users.find((x) => x.email.toLowerCase() === String(body.email || '').toLowerCase());
      if (!u) httpErr(404, 'Account not found.');
      u.otpCode = String(Math.floor(100000 + Math.random() * 900000));
      return done({ success: true, message: 'New code sent.', demoOtp: u.otpCode });
    }
    if (method === 'POST' && pathname === '/api/auth/verify') {
      const u = db.users.find((x) => x.email.toLowerCase() === String(body.email || '').toLowerCase());
      if (!u) httpErr(404, 'Account not found.');
      if (String(u.otpCode) !== String(body.otp).trim()) httpErr(400, 'Invalid 6-digit code.');
      u.verified = true; u.otpCode = null;
      return done({ success: true, token: `demo_tok_${u.id}`, user: sanitizeUser(u) });
    }
    if (method === 'POST' && pathname === '/api/auth/complete-profile') {
      const u = getAuthUser(db, headers);
      if (body.password) u.password = body.password;
      if (body.walletPin) u.walletPin = body.walletPin;
      if (body.state) u.state = body.state;
      if (body.city) u.city = body.city;
      if (body.address) u.address = body.address;
      u.profileCompleted = true;
      return done({ success: true, user: sanitizeUser(u) });
    }
    if (method === 'POST' && pathname === '/api/auth/verify-bank') {
      const u = getAuthUser(db, headers);
      const bank = BANKS.find((b) => b.code === String(body.bankCode));
      if (!bank || !/^\d{10}$/.test(String(body.accountNumber || ''))) httpErr(400, 'Select a bank and enter a 10-digit account number.');
      const resolvedName = String(body.accountNumber).endsWith('9999') ? 'JOHN DOE UNMATCHED ACCOUNT' : u.fullName.toUpperCase();
      const m = matchName(u.fullName, resolvedName);
      if (!m.matched) httpErr(400, `Name mismatch: profile "${u.fullName}" does not match "${resolvedName}" (${m.score}% match).`);
      u.bankVerified = true;
      u.bankAccount = { bankCode: bank.code, bankName: bank.name, accountNumber: body.accountNumber, accountName: resolvedName, matchScore: m.score, verifiedAt: now };
      addNotif(db, u.id, { title: 'Bank Account Verified', body: `${bank.name} (${body.accountNumber}) verified (${m.score}% match).`, type: 'kyc', sms: `Call on Demand: ${bank.name} (${body.accountNumber}) verified.` });
      return done({ success: true, message: `Bank verified (${m.score}% match)!`, bankAccount: u.bankAccount, user: sanitizeUser(u) });
    }
    if (method === 'GET' && pathname === '/api/auth/me') {
      const u = getAuthUser(db, headers);
      return { success: true, user: sanitizeUser(u) };
    }
    if (method === 'PATCH' && pathname === '/api/auth/profile') {
      const u = getAuthUser(db, headers);
      Object.assign(u, body);
      return done({ success: true, user: sanitizeUser(u) });
    }
    if (method === 'POST' && pathname === '/api/wallet/pin') {
      const u = getAuthUser(db, headers);
      if (u.walletPin && body.currentPin && u.walletPin !== body.currentPin) httpErr(400, 'Current PIN incorrect.');
      u.walletPin = body.pin;
      return done({ success: true, user: sanitizeUser(u) });
    }
    if (method === 'POST' && pathname === '/api/security/token') {
      const u = getAuthUser(db, headers);
      if (!u.walletPin) httpErr(400, 'Please set a Wallet PIN first.');
      if (String(body.pin) !== String(u.walletPin)) httpErr(401, 'Incorrect Wallet PIN (Demo PIN: 1234).');
      const rec = { id: gid('sec'), userId: u.id, token: `SEC-${Math.random().toString(36).slice(2, 12).toUpperCase()}`, used: false, createdAt: now };
      db.securityTokens.push(rec);
      return done({ success: true, securityToken: rec.token, tokenId: rec.id });
    }

    // ── WALLET & MONNIFY ───────────────────────────────────
    if (method === 'GET' && pathname === '/api/monnify/banks') return { status: true, data: BANKS };
    if (method === 'GET' && pathname === '/api/wallet/summary') {
      const u = getAuthUser(db, headers);
      return {
        success: true, balance: u.balance, walletId: u.walletId, bankVerified: u.bankVerified, bankAccount: u.bankAccount,
        hasWalletPin: Boolean(u.walletPin), user: sanitizeUser(u),
        recentTransactions: db.transactions.filter((t) => t.userId === u.id).slice(0, 20),
        recentReceipts: db.receipts.filter((r) => r.userId === u.id).slice(0, 20),
      };
    }
    if (method === 'GET' && pathname === '/api/wallet/transactions') {
      const u = getAuthUser(db, headers);
      return { success: true, data: db.transactions.filter((t) => t.userId === u.id) };
    }
    if (method === 'GET' && pathname === '/api/wallet/receipts') {
      const u = getAuthUser(db, headers);
      return { success: true, data: db.receipts.filter((r) => r.userId === u.id) };
    }
    if (method === 'GET' && pathname.startsWith('/api/wallet/receipts/')) {
      const id = pathname.split('/').pop();
      const r = db.receipts.find((x) => x.id === id);
      if (!r) httpErr(404, 'Receipt not found.');
      return { success: true, data: r };
    }
    if (method === 'GET' && pathname === '/api/wallet/lookup') {
      const u = getAuthUser(db, headers);
      const term = (q.get('q') || '').trim().toLowerCase();
      const target = db.users.find((x) => x.id !== u.id && (x.walletId.toLowerCase() === term || x.email.toLowerCase() === term || x.phone === term));
      if (!target) httpErr(404, 'Recipient wallet not found.');
      return { success: true, recipient: { id: target.id, fullName: target.fullName, walletId: target.walletId, email: target.email, phone: target.phone, role: target.role } };
    }
    if (method === 'POST' && pathname === '/api/monnify/initialize') {
      const payRef = `FUND-${Date.now()}`;
      const txRef = `MNFY|SIM|${Date.now()}`;
      db.transactions.unshift({ id: payRef, reference: payRef, monnifyReference: txRef, userId: body.userId, amount: Number(body.amount), type: 'credit', category: 'wallet_fund', description: 'Wallet Deposit via Monnify', status: 'pending', createdAt: now });
      return done({ success: true, simulated: true, transactionRef: txRef, paymentReference: payRef, checkoutUrl: '#' });
    }
    if (method === 'POST' && pathname === '/api/monnify/verify') {
      const pending = db.transactions.find((t) => t.reference === body.paymentReference || t.monnifyReference === body.transactionReference);
      if (!pending) httpErr(404, 'Pending transaction not found.');
      const u = db.users.find((x) => x.id === pending.userId);
      let receipt = null;
      if (pending.status !== 'success' && u) {
        adjustBal(u, pending.amount);
        pending.status = 'success';
        receipt = recordReceipt(db, u, { amount: pending.amount, type: 'credit', category: 'wallet_fund', description: 'Wallet Deposit via Monnify', counterparty: 'Monnify Checkout', reference: `${pending.reference}-CONF` }).receipt;
      }
      return done({ success: true, paymentStatus: 'PAID', amountPaid: pending.amount, balance: u?.balance, receipt });
    }
    if (method === 'POST' && pathname === '/api/wallet/transfer') {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const term = String(body.recipientQuery || '').trim().toLowerCase();
      const target = db.users.find((x) => x.id !== u.id && (x.walletId.toLowerCase() === term || x.email.toLowerCase() === term || x.phone === term));
      if (!target) httpErr(404, 'Recipient wallet not found.');
      const amt = Number(body.amount);
      adjustBal(u, -amt); adjustBal(target, amt);
      const recOut = recordReceipt(db, u, { amount: amt, type: 'debit', category: 'intra_wallet_transfer', description: `Transfer to ${target.fullName} (${target.walletId}) — ${body.narration || ''}`, counterparty: target.fullName, securityTokenId: sec.id });
      recordReceipt(db, target, { amount: amt, type: 'credit', category: 'intra_wallet_received', description: `Received from ${u.fullName} (${u.walletId})`, counterparty: u.fullName, securityTokenId: sec.id });
      return done({ success: true, message: `Transferred ₦${amt.toLocaleString('en-NG')} to ${target.fullName}!`, balance: u.balance, receipt: recOut.receipt });
    }
    if (method === 'POST' && pathname === '/api/monnify/transfer') {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const amt = Number(body.amount);
      adjustBal(u, -amt);
      const rec = recordReceipt(db, u, { amount: amt, type: 'debit', category: 'withdrawal', description: `Bank Withdrawal to ${body.destinationAccountNumber}`, counterparty: body.destinationAccountNumber, securityTokenId: sec.id });
      return done({ success: true, status: true, message: `₦${amt.toLocaleString('en-NG')} withdrawn successfully!`, balance: u.balance, receipt: rec.receipt });
    }

    // ── DATA & AIRTIME (VAS) ───────────────────────────────
    if (method === 'GET' && pathname === '/api/vas/billers') return { status: true, data: VAS_BILLERS };
    if (method === 'GET' && pathname === '/api/vas/products') {
      let list = VAS_PRODUCTS[(q.get('biller_code') || '').toUpperCase()] || [];
      if (q.get('category_code')) list = list.filter((p) => p.category === q.get('category_code').toUpperCase());
      return { status: true, data: list };
    }
    if (method === 'POST' && pathname === '/api/vas/vend') {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const amt = Number(body.amount);
      adjustBal(u, -amt);
      const rec = recordReceipt(db, u, { amount: amt, type: 'debit', category: 'data_airtime', description: `${body.description || body.productCode} to ${body.phoneNumber}`, counterparty: body.billerCode || 'Monnify VAS', securityTokenId: sec.id });
      return done({ success: true, status: true, message: `${body.description || body.productCode} delivered to ${body.phoneNumber}!`, balance: u.balance, receipt: rec.receipt });
    }

    // ── FOOD & SUBSCRIPTIONS ───────────────────────────────
    if (method === 'GET' && pathname === '/api/food/menu') return { success: true, data: db.foodMenu };
    if (method === 'POST' && pathname === '/api/food/menu') {
      getAuthUser(db, headers);
      const item = { id: gid('food'), available: true, subscriptionEligible: true, ...body, price: Number(body.price), createdAt: now };
      db.foodMenu.unshift(item);
      return done({ success: true, data: item });
    }
    if (method === 'PATCH' && pathname.startsWith('/api/food/menu/')) {
      const item = db.foodMenu.find((m) => m.id === pathname.split('/').pop());
      if (item) Object.assign(item, body);
      return done({ success: true, data: item });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/food/menu/')) {
      db.foodMenu = db.foodMenu.filter((m) => m.id !== pathname.split('/').pop());
      return done({ success: true });
    }
    if (method === 'GET' && pathname === '/api/food/orders') {
      const u = getAuthUser(db, headers);
      return { success: true, data: u.role === 'admin' ? db.foodOrders : db.foodOrders.filter((o) => o.customerId === u.id) };
    }
    if (method === 'POST' && pathname === '/api/food/orders') {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const items = (body.items || []).map((e) => {
        const m = db.foodMenu.find((x) => x.id === e.menuItemId);
        return { menuItemId: m.id, name: m.name, vendor: m.vendor, unitPrice: m.price, quantity: e.quantity, lineTotal: m.price * e.quantity };
      });
      const subtotal = items.reduce((a, i) => a + i.lineTotal, 0);
      const total = subtotal + 1000;
      adjustBal(u, -total);
      const summary = items.map((i) => `${i.quantity}x ${i.name}`).join(', ');
      const ordId = gid('ford');
      const log = createLogistics(db, {
        sourceService: 'food', sourceOrderId: ordId, customerId: u.id, customerName: u.fullName, customerPhone: u.phone,
        deliveryScope: 'intra-state', taskType: 'delivery', pickupLocation: `${items[0].vendor} Kitchen`, dropoffLocation: body.deliveryAddress,
        pickupState: body.deliveryState || u.state, dropoffState: body.deliveryState || u.state, packageSummary: `Food: ${summary}`, deliveryFee: 1000, autoAssign: true,
      });
      const order = { id: ordId, customerId: u.id, customerName: u.fullName, items, subtotal, deliveryFee: 1000, totalAmount: total, deliveryAddress: body.deliveryAddress, status: log.status, deliveryStatus: log.status, logisticsId: log.id, trackingCode: log.trackingCode, operatorId: log.operatorId, operatorName: log.operatorName, rating: null, feedback: null, createdAt: now };
      db.foodOrders.unshift(order);
      const rec = recordReceipt(db, u, { amount: total, type: 'debit', category: 'food_order', description: `Food Order: ${summary}`, counterparty: 'Call on Demand Food', securityTokenId: sec.id });
      return done({ success: true, message: 'Food order placed & logistics dispatched!', data: order, logistics: log, receipt: rec.receipt, balance: u.balance });
    }
    if (method === 'POST' && /^\/api\/food\/orders\/.+\/feedback$/.test(pathname)) {
      const id = pathname.split('/')[4];
      const o = db.foodOrders.find((x) => x.id === id);
      if (o) { o.rating = Number(body.rating); o.feedback = body.feedback; }
      return done({ success: true, message: 'Thank you for rating your food delivery!' });
    }
    if (method === 'GET' && pathname === '/api/food/subscriptions') {
      const u = getAuthUser(db, headers);
      return { success: true, data: u.role === 'admin' ? db.foodSubscriptions : db.foodSubscriptions.filter((s) => s.customerId === u.id) };
    }
    if (method === 'POST' && pathname === '/api/food/subscriptions') {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const m = db.foodMenu.find((x) => x.id === body.menuItemId);
      const amt = m.price * Number(body.quantity || 1) + 800;
      adjustBal(u, -amt);
      const sub = { id: gid('fsub'), customerId: u.id, customerName: u.fullName, menuItemId: m.id, menuItemName: m.name, vendor: m.vendor, quantity: Number(body.quantity || 1), cycleAmount: amt, frequency: body.frequency, preferredTime: body.preferredTime, deliveryAddress: body.deliveryAddress, deliveryState: body.deliveryState || u.state, status: 'active', deliveriesCompleted: 1, createdAt: now };
      db.foodSubscriptions.unshift(sub);
      createLogistics(db, { sourceService: 'food', sourceOrderId: sub.id, customerId: u.id, customerName: u.fullName, customerPhone: u.phone, deliveryScope: 'intra-state', taskType: 'delivery', pickupLocation: `${m.vendor} Kitchen`, dropoffLocation: sub.deliveryAddress, pickupState: sub.deliveryState, dropoffState: sub.deliveryState, packageSummary: `Food Sub (${sub.frequency}): ${sub.quantity}x ${m.name}`, deliveryFee: 800, autoAssign: true });
      const rec = recordReceipt(db, u, { amount: amt, type: 'debit', category: 'food_subscription', description: `Food Subscription (${sub.frequency}): ${m.name}`, counterparty: 'Call on Demand Food', securityTokenId: sec.id });
      return done({ success: true, message: `Recurring ${sub.frequency} food subscription activated!`, data: sub, receipt: rec.receipt, balance: u.balance });
    }
    if (method === 'PATCH' && pathname.startsWith('/api/food/subscriptions/')) {
      const s = db.foodSubscriptions.find((x) => x.id === pathname.split('/').pop());
      if (s) Object.assign(s, body);
      return done({ success: true, data: s });
    }
    if (method === 'POST' && /^\/api\/food\/subscriptions\/.+\/run$/.test(pathname)) {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const id = pathname.split('/')[4];
      const s = db.foodSubscriptions.find((x) => x.id === id);
      adjustBal(u, -s.cycleAmount);
      s.deliveriesCompleted += 1;
      createLogistics(db, { sourceService: 'food', sourceOrderId: s.id, customerId: u.id, customerName: u.fullName, customerPhone: u.phone, deliveryScope: 'intra-state', taskType: 'delivery', pickupLocation: `${s.vendor} Kitchen`, dropoffLocation: s.deliveryAddress, pickupState: s.deliveryState, dropoffState: s.deliveryState, packageSummary: `Recurring Food: ${s.quantity}x ${s.menuItemName}`, deliveryFee: 800, autoAssign: true });
      const rec = recordReceipt(db, u, { amount: s.cycleAmount, type: 'debit', category: 'food_subscription', description: `Recurring Food Delivery: ${s.menuItemName}`, counterparty: 'Call on Demand Food', securityTokenId: sec.id });
      return done({ success: true, message: 'Recurring meal dispatched!', data: s, receipt: rec.receipt, balance: u.balance });
    }

    // ── LAUNDRY ────────────────────────────────────────────
    if (method === 'GET' && pathname === '/api/laundry/services') return { success: true, data: db.laundryServices };
    if (method === 'POST' && pathname === '/api/laundry/services') {
      const s = { id: gid('lnd'), available: true, ...body, price: Number(body.price), createdAt: now };
      db.laundryServices.unshift(s);
      return done({ success: true, data: s });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/laundry/services/')) {
      db.laundryServices = db.laundryServices.filter((s) => s.id !== pathname.split('/').pop());
      return done({ success: true });
    }
    if (method === 'GET' && pathname === '/api/laundry/orders') {
      const u = getAuthUser(db, headers);
      return { success: true, data: u.role === 'admin' ? db.laundryOrders : db.laundryOrders.filter((o) => o.customerId === u.id) };
    }
    if (method === 'POST' && pathname === '/api/laundry/orders/request') {
      const u = getAuthUser(db, headers);
      const items = (body.items || []).map((e) => {
        const s = db.laundryServices.find((x) => x.id === e.serviceId);
        return { serviceId: s.id, name: s.name, unit: s.unit, unitPrice: s.price, quantity: e.quantity, lineTotal: s.price * e.quantity };
      });
      const subtotal = items.reduce((a, i) => a + i.lineTotal, 0);
      const order = { id: gid('lord'), customerId: u.id, customerName: u.fullName, customerPhone: u.phone, items, subtotal, collectionDeliveryFee: 1500, totalAmount: subtotal + 1500, pickupAddress: body.pickupAddress, deliveryAddress: body.deliveryAddress || body.pickupAddress, state: body.state || u.state, notes: body.notes || '', status: 'awaiting_approval', approvalNote: '', paid: false, createdAt: now };
      db.laundryOrders.unshift(order);
      db.users.filter((x) => x.role === 'admin').forEach((adm) => addNotif(db, adm.id, { title: 'New Laundry Approval Request', body: `${u.fullName} requested laundry service (₦${order.totalAmount.toLocaleString('en-NG')}).`, type: 'laundry_approval' }));
      return done({ success: true, message: 'Laundry request submitted for Admin approval!', data: order });
    }
    if (method === 'POST' && /^\/api\/laundry\/orders\/.+\/approve$/.test(pathname)) {
      const id = pathname.split('/')[4];
      const o = db.laundryOrders.find((x) => x.id === id);
      o.status = body.decision || 'approved';
      if (body.adjustedTotal > 0) o.totalAmount = Number(body.adjustedTotal);
      o.approvalNote = body.approvalNote || '';
      addNotif(db, o.customerId, { title: o.status === 'approved' ? 'Laundry Request Approved!' : 'Laundry Declined', body: `Laundry order ${o.id} is ${o.status} at ₦${o.totalAmount.toLocaleString('en-NG')}.`, type: 'laundry_approval', sms: `Call on Demand: Laundry request ${o.status}.` });
      return done({ success: true, message: `Laundry order ${o.status}!`, data: o });
    }
    if (method === 'POST' && /^\/api\/laundry\/orders\/.+\/pay$/.test(pathname)) {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const id = pathname.split('/')[4];
      const o = db.laundryOrders.find((x) => x.id === id);
      if (o.status !== 'approved') httpErr(400, 'Laundry must be approved before payment.');
      adjustBal(u, -o.totalAmount);
      const summary = o.items.map((i) => `${i.quantity}x ${i.name}`).join(', ');
      const log = createLogistics(db, { sourceService: 'laundry', sourceOrderId: o.id, customerId: u.id, customerName: u.fullName, customerPhone: u.phone, deliveryScope: 'intra-state', taskType: 'collection_and_delivery', pickupLocation: o.pickupAddress, dropoffLocation: o.deliveryAddress, pickupState: o.state, dropoffState: o.state, packageSummary: `Laundry (Collect & Deliver): ${summary}`, deliveryFee: 1500, autoAssign: true });
      Object.assign(o, { paid: true, status: log.status, deliveryStatus: log.status, logisticsId: log.id, trackingCode: log.trackingCode, operatorId: log.operatorId, operatorName: log.operatorName });
      const rec = recordReceipt(db, u, { amount: o.totalAmount, type: 'debit', category: 'laundry_service', description: `Laundry Service: ${summary}`, counterparty: 'Call on Demand Laundry', securityTokenId: sec.id });
      return done({ success: true, message: 'Laundry paid & operator dispatched for collection and delivery!', data: o, logistics: log, receipt: rec.receipt, balance: u.balance });
    }
    if (method === 'POST' && /^\/api\/laundry\/orders\/.+\/feedback$/.test(pathname)) {
      const o = db.laundryOrders.find((x) => x.id === pathname.split('/')[4]);
      if (o) { o.rating = Number(body.rating); o.feedback = body.feedback; }
      return done({ success: true, message: 'Thank you for rating our laundry service!' });
    }

    // ── SHOP ───────────────────────────────────────────────
    if (method === 'GET' && pathname === '/api/shop/items') return { success: true, data: db.shopItems };
    if (method === 'POST' && pathname === '/api/shop/items') {
      const it = { id: gid('shp'), available: true, ...body, price: Number(body.price), stock: Number(body.stock || 10), createdAt: now };
      db.shopItems.unshift(it);
      return done({ success: true, data: it });
    }
    if (method === 'PATCH' && pathname.startsWith('/api/shop/items/')) {
      const it = db.shopItems.find((x) => x.id === pathname.split('/').pop());
      if (it) Object.assign(it, body);
      return done({ success: true, data: it });
    }
    if (method === 'DELETE' && pathname.startsWith('/api/shop/items/')) {
      db.shopItems = db.shopItems.filter((x) => x.id !== pathname.split('/').pop());
      return done({ success: true });
    }
    if (method === 'GET' && pathname === '/api/shop/orders') {
      const u = getAuthUser(db, headers);
      return { success: true, data: u.role === 'admin' ? db.shopOrders : db.shopOrders.filter((o) => o.customerId === u.id) };
    }
    if (method === 'POST' && pathname === '/api/shop/orders') {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const items = (body.items || []).map((e) => {
        const it = db.shopItems.find((x) => x.id === e.itemId);
        if (it.stock < e.quantity) httpErr(400, `Only ${it.stock} left of ${it.name}`);
        it.stock -= e.quantity;
        return { itemId: it.id, name: it.name, unitPrice: it.price, quantity: e.quantity, lineTotal: it.price * e.quantity };
      });
      const subtotal = items.reduce((a, i) => a + i.lineTotal, 0);
      const fee = body.deliveryScope === 'inter-state' ? 4500 : 1500;
      const total = subtotal + fee;
      adjustBal(u, -total);
      const summary = items.map((i) => `${i.quantity}x ${i.name}`).join(', ');
      const ordId = gid('sord');
      const log = createLogistics(db, { sourceService: 'shop', sourceOrderId: ordId, customerId: u.id, customerName: u.fullName, customerPhone: u.phone, deliveryScope: body.deliveryScope || 'intra-state', taskType: 'delivery', pickupLocation: 'Call on Demand Warehouse', dropoffLocation: body.deliveryAddress, pickupState: 'Lagos', dropoffState: body.deliveryState || u.state, packageSummary: `Shop: ${summary}`, deliveryFee: fee, autoAssign: true });
      const ord = { id: ordId, customerId: u.id, customerName: u.fullName, items, subtotal, deliveryFee: fee, totalAmount: total, deliveryAddress: body.deliveryAddress, status: log.status, deliveryStatus: log.status, logisticsId: log.id, trackingCode: log.trackingCode, operatorId: log.operatorId, operatorName: log.operatorName, rating: null, createdAt: now };
      db.shopOrders.unshift(ord);
      const rec = recordReceipt(db, u, { amount: total, type: 'debit', category: 'shop_purchase', description: `Shop Order: ${summary}`, counterparty: 'Call on Demand Shop', securityTokenId: sec.id });
      return done({ success: true, message: 'Shop order paid & logistics requested!', data: ord, logistics: log, receipt: rec.receipt, balance: u.balance });
    }
    if (method === 'POST' && /^\/api\/shop\/orders\/.+\/feedback$/.test(pathname)) {
      const o = db.shopOrders.find((x) => x.id === pathname.split('/')[4]);
      if (o) { o.rating = Number(body.rating); o.feedback = body.feedback; }
      return done({ success: true, message: 'Thank you for rating your shop order!' });
    }

    // ── LOGISTICS ──────────────────────────────────────────
    if (method === 'GET' && pathname === '/api/logistics/requests') {
      const u = getAuthUser(db, headers);
      let list = db.logisticsRequests;
      if (u.role === 'operator') list = list.filter((t) => t.operatorId === u.id || !t.operatorId || t.status === 'pending');
      else if (u.role !== 'admin') list = list.filter((t) => t.customerId === u.id);
      return { success: true, data: list };
    }
    if (method === 'POST' && pathname === '/api/logistics/requests') {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const inter = body.deliveryScope === 'inter-state' || body.pickupState !== body.dropoffState;
      const scope = inter ? 'inter-state' : 'intra-state';
      const w = Math.max(0.5, Number(body.weightKg || 1));
      const fee = (inter ? 5000 : 1800) + Math.round(w * (inter ? 600 : 200));
      adjustBal(u, -fee);
      const task = createLogistics(db, { sourceService: 'standalone', sourceOrderId: null, customerId: u.id, customerName: u.fullName, customerPhone: u.phone, deliveryScope: scope, taskType: 'delivery', pickupLocation: body.pickupLocation, dropoffLocation: body.dropoffLocation, pickupState: body.pickupState, dropoffState: body.dropoffState, packageSummary: `${scope.toUpperCase()} (${w}kg): ${body.packageDescription}`, deliveryFee: fee, autoAssign: true });
      const rec = recordReceipt(db, u, { amount: fee, type: 'debit', category: 'logistics_delivery', description: `Logistics (${scope}): ${body.pickupState} → ${body.dropoffState}`, counterparty: 'Call on Demand Logistics', securityTokenId: sec.id });
      return done({ success: true, message: `${scope} delivery booked (${task.trackingCode})!`, data: task, receipt: rec.receipt, balance: u.balance });
    }
    if (method === 'POST' && /^\/api\/logistics\/requests\/.+\/assign$/.test(pathname)) {
      const u = getAuthUser(db, headers);
      const task = db.logisticsRequests.find((t) => t.id === pathname.split('/')[4]);
      const op = db.users.find((x) => x.id === (u.role === 'operator' ? u.id : body.operatorId));
      task.operatorId = op.id; task.operatorName = op.fullName;
      if (task.status === 'pending') task.status = 'assigned';
      task.timeline.push({ status: 'assigned', label: STATUS_LABELS.assigned, note: `Assigned to ${op.fullName}`, at: now });
      return done({ success: true, message: `Assigned to ${op.fullName}.`, data: task });
    }
    if (method === 'PATCH' && /^\/api\/logistics\/requests\/.+\/status$/.test(pathname)) {
      const u = getAuthUser(db, headers);
      const task = db.logisticsRequests.find((t) => t.id === pathname.split('/')[4]);
      task.status = body.status;
      task.updatedAt = now;
      if (!task.operatorId && u.role === 'operator') { task.operatorId = u.id; task.operatorName = u.fullName; }
      task.timeline.push({ status: body.status, label: STATUS_LABELS[body.status] || body.status, note: `Updated by ${u.fullName}`, at: now });
      const parentMap = { food: db.foodOrders, laundry: db.laundryOrders, shop: db.shopOrders, errand: db.errands };
      const parent = (parentMap[task.sourceService] || []).find((p) => p.id === task.sourceOrderId);
      if (parent) { parent.deliveryStatus = body.status; parent.status = body.status; parent.operatorName = task.operatorName; }
      if (body.status === 'delivered' && task.operatorId) {
        const op = db.users.find((x) => x.id === task.operatorId);
        if (op) op.completedTasks = (op.completedTasks || 0) + 1;
      }
      addNotif(db, task.customerId, { title: `Delivery Update (${task.trackingCode}): ${STATUS_LABELS[body.status] || body.status}`, body: `${task.packageSummary} (Operator: ${task.operatorName || u.fullName})`, type: 'delivery_update', sms: `Call on Demand (${task.trackingCode}): ${STATUS_LABELS[body.status] || body.status}.` });
      return done({ success: true, message: `Updated ${task.trackingCode} to ${STATUS_LABELS[body.status] || body.status}!`, data: task });
    }
    if (method === 'POST' && /^\/api\/logistics\/requests\/.+\/feedback$/.test(pathname)) {
      const t = db.logisticsRequests.find((x) => x.id === pathname.split('/')[4]);
      if (t) { t.rating = Number(body.rating); t.feedback = body.feedback; }
      return done({ success: true, message: 'Thank you for your feedback!' });
    }

    // ── CROWD FUNDING ──────────────────────────────────────
    if (method === 'GET' && pathname === '/api/crowdfunding/campaigns') return { success: true, data: db.campaigns };
    if (method === 'POST' && pathname === '/api/crowdfunding/campaigns') {
      const c = { id: gid('cmp'), ...body, targetAmount: Number(body.targetAmount), raisedAmount: 0, contributorsCount: 0, status: 'active', deadline: new Date(Date.now() + Number(body.deadlineDays || 45) * 86400000).toISOString(), updates: [], createdAt: now };
      db.campaigns.unshift(c);
      return done({ success: true, data: c });
    }
    if (method === 'POST' && /^\/api\/crowdfunding\/campaigns\/.+\/updates$/.test(pathname)) {
      const u = getAuthUser(db, headers);
      const c = db.campaigns.find((x) => x.id === pathname.split('/')[4]);
      c.updates.unshift({ id: gid('upd'), message: body.message, authorName: u.fullName, createdAt: now });
      const uids = [...new Set(db.contributions.filter((x) => x.campaignId === c.id).map((x) => x.userId))];
      uids.forEach((uid) => addNotif(db, uid, { title: `Campaign Update: ${c.title}`, body: body.message, type: 'crowdfunding_update', sms: `Call on Demand (${c.title}): ${body.message}` }));
      return done({ success: true, message: `Update sent to ${uids.length} contributor(s)!`, data: c });
    }
    if (method === 'POST' && /^\/api\/crowdfunding\/campaigns\/.+\/contribute$/.test(pathname)) {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const c = db.campaigns.find((x) => x.id === pathname.split('/')[4]);
      const amt = Number(body.amount);
      adjustBal(u, -amt);
      c.raisedAmount += amt; c.contributorsCount += 1;
      if (c.raisedAmount >= c.targetAmount) c.status = 'funded';
      const contrib = { id: gid('cnt'), campaignId: c.id, campaignTitle: c.title, userId: u.id, contributorName: u.fullName, amount: amt, message: body.message || '', createdAt: now };
      db.contributions.unshift(contrib);
      const rec = recordReceipt(db, u, { amount: amt, type: 'debit', category: 'crowdfunding', description: `Crowd Funding: ${c.title}`, counterparty: c.title, securityTokenId: sec.id });
      return done({ success: true, message: `Contributed ₦${amt.toLocaleString('en-NG')} to "${c.title}"!`, campaign: c, receipt: rec.receipt, balance: u.balance });
    }
    if (method === 'GET' && pathname === '/api/crowdfunding/contributions') {
      const u = getAuthUser(db, headers);
      return { success: true, data: u.role === 'admin' ? db.contributions : db.contributions.filter((c) => c.userId === u.id) };
    }

    // ── INVESTMENT FINANCE ─────────────────────────────────
    if (method === 'GET' && pathname === '/api/investments/plans') return { success: true, data: db.investmentPlans };
    if (method === 'POST' && pathname === '/api/investments/plans') {
      const p = { id: gid('invp'), active: true, maxAmount: 10000000, payoutFrequency: 'At Maturity', ...body, roiPercent: Number(body.roiPercent), durationDays: Number(body.durationDays), minAmount: Number(body.minAmount), createdAt: now };
      db.investmentPlans.unshift(p);
      return done({ success: true, data: p });
    }
    if (method === 'GET' && pathname === '/api/investments') {
      const u = getAuthUser(db, headers);
      return { success: true, data: u.role === 'admin' ? db.investments : db.investments.filter((i) => i.userId === u.id) };
    }
    if (method === 'POST' && pathname === '/api/investments') {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const p = db.investmentPlans.find((x) => x.id === body.planId);
      const principal = Number(body.amount);
      adjustBal(u, -principal);
      const profit = Math.round(principal * (p.roiPercent / 100) * (p.durationDays / 365));
      const inv = { id: gid('inv'), userId: u.id, investorName: u.fullName, planId: p.id, planName: p.name, roiPercent: p.roiPercent, durationDays: p.durationDays, principal, expectedProfit: profit, maturityValue: principal + profit, startDate: now, maturityDate: new Date(Date.now() + p.durationDays * 86400000).toISOString(), status: 'active', createdAt: now };
      db.investments.unshift(inv);
      const rec = recordReceipt(db, u, { amount: principal, type: 'debit', category: 'investment', description: `Investment: ${p.name} (${p.roiPercent}% p.a.)`, counterparty: 'Call on Demand Investments', securityTokenId: sec.id });
      return done({ success: true, message: `Invested ₦${principal.toLocaleString('en-NG')} in ${p.name}!`, data: inv, receipt: rec.receipt, balance: u.balance });
    }
    if (method === 'POST' && /^\/api\/investments\/.+\/payout$/.test(pathname)) {
      const inv = db.investments.find((x) => x.id === pathname.split('/')[3]);
      const investor = db.users.find((x) => x.id === inv.userId);
      adjustBal(investor, inv.maturityValue);
      inv.status = 'paid_out'; inv.paidOutAt = now;
      const rec = recordReceipt(db, investor, { amount: inv.maturityValue, type: 'credit', category: 'investment_payout', description: `Investment Payout (${inv.planName})`, counterparty: 'Call on Demand Investments' });
      return done({ success: true, message: `Paid out ₦${inv.maturityValue.toLocaleString('en-NG')} to ${investor.fullName}!`, data: inv, receipt: rec.receipt });
    }

    // ── FLEXI ERRAND ───────────────────────────────────────
    if (method === 'GET' && pathname === '/api/errands') {
      const u = getAuthUser(db, headers);
      return { success: true, data: u.role === 'admin' ? db.errands : db.errands.filter((e) => e.customerId === u.id) };
    }
    if (method === 'POST' && pathname === '/api/errands') {
      const u = getAuthUser(db, headers);
      const sec = validateSecToken(db, u, headers, body);
      const fee = Number(body.serviceFee || 2500);
      adjustBal(u, -fee);
      const id = gid('err');
      const log = createLogistics(db, { sourceService: 'errand', sourceOrderId: id, customerId: u.id, customerName: u.fullName, customerPhone: u.phone, deliveryScope: 'intra-state', taskType: 'errand', pickupLocation: body.pickupLocation, dropoffLocation: body.dropoffLocation, pickupState: body.state || u.state, dropoffState: body.state || u.state, packageSummary: `Flexi Errand (${body.errandType}): ${body.title}`, deliveryFee: fee, autoAssign: true });
      const err = { id, customerId: u.id, customerName: u.fullName, ...body, serviceFee: fee, status: log.status, deliveryStatus: log.status, logisticsId: log.id, trackingCode: log.trackingCode, operatorId: log.operatorId, operatorName: log.operatorName, rating: null, createdAt: now };
      db.errands.unshift(err);
      const rec = recordReceipt(db, u, { amount: fee, type: 'debit', category: 'flexi_errand', description: `Flexi Errand: ${body.title}`, counterparty: 'Call on Demand Flexi Errand', securityTokenId: sec.id });
      return done({ success: true, message: 'Flexi Errand created & operator assigned!', data: err, logistics: log, receipt: rec.receipt, balance: u.balance });
    }
    if (method === 'POST' && /^\/api\/errands\/.+\/feedback$/.test(pathname)) {
      const e = db.errands.find((x) => x.id === pathname.split('/')[3]);
      if (e) { e.rating = Number(body.rating); e.feedback = body.feedback; }
      return done({ success: true, message: 'Thank you for rating your Flexi Errand!' });
    }

    // ── NOTIFICATIONS ──────────────────────────────────────
    if (method === 'GET' && pathname === '/api/notifications') {
      const u = getAuthUser(db, headers);
      const list = db.notifications.filter((n) => n.userId === u.id);
      return { success: true, unreadCount: list.filter((n) => !n.read).length, notifications: list, smsLogs: db.smsLogs.filter((s) => s.userId === u.id || s.phone === u.phone) };
    }
    if (method === 'POST' && pathname === '/api/notifications/read-all') {
      const u = getAuthUser(db, headers);
      db.notifications.filter((n) => n.userId === u.id).forEach((n) => (n.read = true));
      return done({ success: true });
    }
    if (method === 'GET' && pathname === '/api/notifications/logs') {
      const u = getAuthUser(db, headers);
      return {
        success: true,
        smsLogs: u.role === 'admin' ? db.smsLogs : db.smsLogs.filter((s) => s.userId === u.id || s.phone === u.phone),
        pushLogs: u.role === 'admin' ? db.pushLogs : db.pushLogs.filter((p) => (p.recipientIds || []).includes(u.id)),
      };
    }
    if (method === 'POST' && pathname === '/api/notifications/broadcast') {
      const targets = db.users.filter((u) => (!body.filters?.role || u.role === body.filters.role) && (!body.filters?.state || u.state === body.filters.state));
      targets.forEach((u) => addNotif(db, u.id, { title: body.title, body: body.body, type: body.type || 'promotion', sms: body.sendSms ? `Call on Demand: ${body.title} - ${body.body}` : null }));
      return done({ success: true, sentCount: targets.length });
    }

    // ── ADMIN ──────────────────────────────────────────────
    if (method === 'GET' && pathname === '/api/admin/operators') {
      return { success: true, data: db.users.filter((u) => u.role === 'operator').map(sanitizeUser) };
    }
    if (method === 'GET' && pathname === '/api/admin/users') {
      return { success: true, data: db.users.map(sanitizeUser) };
    }
    if (method === 'PATCH' && /^\/api\/admin\/users\/.+\/role$/.test(pathname)) {
      const u = db.users.find((x) => x.id === pathname.split('/')[4]);
      if (u) u.role = body.role;
      return done({ success: true, data: sanitizeUser(u) });
    }
    if (method === 'GET' && pathname === '/api/admin/transactions') {
      return { success: true, transactions: db.transactions, receipts: db.receipts };
    }
    if (method === 'GET' && pathname === '/api/admin/overview') {
      return {
        success: true,
        kpis: {
          totalUsers: db.users.length,
          customersCount: db.users.filter((u) => u.role === 'customer').length,
          operatorsCount: db.users.filter((u) => u.role === 'operator').length,
          adminsCount: db.users.filter((u) => u.role === 'admin').length,
          totalVolume: db.transactions.reduce((a, t) => a + Number(t.amount || 0), 0),
          totalTransactions: db.transactions.length,
          totalReceipts: db.receipts.length,
          foodOrdersCount: db.foodOrders.length,
          activeFoodSubsCount: db.foodSubscriptions.filter((s) => s.status === 'active').length,
          laundryOrdersCount: db.laundryOrders.length,
          pendingLaundryApprovals: db.laundryOrders.filter((l) => l.status === 'awaiting_approval').length,
          shopOrdersCount: db.shopOrders.length,
          logisticsTotal: db.logisticsRequests.length,
          logisticsActive: db.logisticsRequests.filter((l) => l.status !== 'delivered' && l.status !== 'cancelled').length,
          errandsCount: db.errands.length,
          crowdfundingRaised: db.campaigns.reduce((a, c) => a + Number(c.raisedAmount || 0), 0),
          activeInvestmentsAum: db.investments.filter((i) => i.status === 'active').reduce((a, i) => a + Number(i.principal || 0), 0),
          smsSentCount: db.smsLogs.length,
          pushSentCount: db.pushLogs.length,
        },
        recentTransactions: db.transactions.slice(0, 30),
      };
    }

    httpErr(404, `Demo route not found: ${method} ${pathname}`);
  }

  return { handle, resetDemo };
})();

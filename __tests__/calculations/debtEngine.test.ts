import {
  calculateBalances,
  calculateUserBalance,
  simplifyDebts,
  calculateSettlement,
  getPeopleDebts,
} from '../../src/features/balances/calculations/debtEngine';
import { Expense, Settlement, Group, Friend } from '../../src/types';
import { formatMoney } from '../../src/utils/money';

describe('Debt and Balance Calculation Engine', () => {
  it('correctly calculates balances when Person A pays full amount for B and C', () => {
    // Total 3000: A paid 3000, split 1000 each
    const expense: Expense = {
      id: 'e1',
      title: 'Cab ride',
      totalAmount: 3000,
      currency: 'INR',
      date: '2026-11-01',
      category: 'Transport',
      splitMethod: 'equally',
      createdBy: 'uA',
      createdAt: '2026-11-01T10:00:00Z',
      participants: [
        { userId: 'uA', name: 'Alice', paidAmount: 3000, shareAmount: 1000, netBalance: 2000 },
        { userId: 'uB', name: 'Bob', paidAmount: 0, shareAmount: 1000, netBalance: -1000 },
        { userId: 'uC', name: 'Charlie', paidAmount: 0, shareAmount: 1000, netBalance: -1000 },
      ],
    };

    const balances = calculateBalances([expense], [], 'INR');
    expect(balances['uA'].netAmount).toBe(2000); // Alice is owed 2000
    expect(balances['uB'].netAmount).toBe(-1000); // Bob owes 1000
    expect(balances['uC'].netAmount).toBe(-1000); // Charlie owes 1000

    const simplified = simplifyDebts([expense], [], 'INR');
    expect(simplified.length).toBe(2);
    // Both Bob and Charlie should pay Alice 1000
    const bobToAlice = simplified.find(d => d.fromUserId === 'uB' && d.toUserId === 'uA');
    const charlieToAlice = simplified.find(d => d.fromUserId === 'uC' && d.toUserId === 'uA');
    expect(bobToAlice?.amount).toBe(1000);
    expect(charlieToAlice?.amount).toBe(1000);
  });

  it('performs smart debt simplification (A owes B ₹500, B owes C ₹500 -> A pays C ₹500)', () => {
    // Expense 1: Bob paid 1000 for Alice and Bob (Alice owes Bob 500)
    const exp1: Expense = {
      id: 'e1',
      title: 'Dinner',
      totalAmount: 1000,
      currency: 'INR',
      date: '2026-11-01',
      category: 'Food',
      splitMethod: 'equally',
      createdBy: 'uB',
      createdAt: '2026-11-01T10:00:00Z',
      participants: [
        { userId: 'uB', name: 'Bob', paidAmount: 1000, shareAmount: 500, netBalance: 500 },
        { userId: 'uA', name: 'Alice', paidAmount: 0, shareAmount: 500, netBalance: -500 },
      ],
    };

    // Expense 2: Charlie paid 1000 for Bob and Charlie (Bob owes Charlie 500)
    const exp2: Expense = {
      id: 'e2',
      title: 'Groceries',
      totalAmount: 1000,
      currency: 'INR',
      date: '2026-11-02',
      category: 'Groceries',
      splitMethod: 'equally',
      createdBy: 'uC',
      createdAt: '2026-11-02T10:00:00Z',
      participants: [
        { userId: 'uC', name: 'Charlie', paidAmount: 1000, shareAmount: 500, netBalance: 500 },
        { userId: 'uB', name: 'Bob', paidAmount: 0, shareAmount: 500, netBalance: -500 },
      ],
    };

    // Bob's net balance should be 0 (+500 from exp1, -500 from exp2)
    // Alice's net balance: -500
    // Charlie's net balance: +500
    const balances = calculateBalances([exp1, exp2], [], 'INR');
    expect(balances['uB'].netAmount).toBe(0);
    expect(balances['uA'].netAmount).toBe(-500);
    expect(balances['uC'].netAmount).toBe(500);

    const simplified = simplifyDebts([exp1, exp2], [], 'INR');
    // Simplified into single transaction: Alice pays Charlie 500 directly!
    expect(simplified.length).toBe(1);
    expect(simplified[0].fromUserId).toBe('uA');
    expect(simplified[0].toUserId).toBe('uC');
    expect(simplified[0].amount).toBe(500);
  });

  it('updates balances when a partial or full settlement is recorded', () => {
    const expense: Expense = {
      id: 'e1',
      title: 'Hotel',
      totalAmount: 2000,
      currency: 'INR',
      date: '2026-11-01',
      category: 'Travel',
      splitMethod: 'equally',
      createdBy: 'uA',
      createdAt: '2026-11-01T10:00:00Z',
      participants: [
        { userId: 'uA', name: 'Alice', paidAmount: 2000, shareAmount: 1000, netBalance: 1000 },
        { userId: 'uB', name: 'Bob', paidAmount: 0, shareAmount: 1000, netBalance: -1000 },
      ],
    };

    // Bob makes partial settlement of 600
    const settlement1: Settlement = {
      id: 's1',
      payerId: 'uB',
      payerName: 'Bob',
      receiverId: 'uA',
      receiverName: 'Alice',
      amount: 600,
      currency: 'INR',
      paymentMethod: 'UPI',
      status: 'CONFIRMED',
      date: '2026-11-02',
      createdAt: '2026-11-02T12:00:00Z',
    };

    let balances = calculateBalances([expense], [settlement1], 'INR');
    expect(balances['uA'].netAmount).toBe(400); // Alice is now owed only 400
    expect(balances['uB'].netAmount).toBe(-400); // Bob owes only 400

    // Bob settles the remaining 400
    const settlement2: Settlement = {
      id: 's2',
      payerId: 'uB',
      payerName: 'Bob',
      receiverId: 'uA',
      receiverName: 'Alice',
      amount: 400,
      currency: 'INR',
      paymentMethod: 'Cash',
      status: 'CONFIRMED',
      date: '2026-11-03',
      createdAt: '2026-11-03T12:00:00Z',
    };

    balances = calculateBalances([expense], [settlement1, settlement2], 'INR');
    expect(balances['uA'].netAmount).toBe(0);
    expect(balances['uB'].netAmount).toBe(0);

    const simplified = simplifyDebts([expense], [settlement1, settlement2], 'INR');
    expect(simplified.length).toBe(0); // Zero debts remaining
  });

  it('calculateSettlement utility returns remaining balance and settled flag', () => {
    const partial = calculateSettlement(1000, 450, 'INR');
    expect(partial.remainingDebt).toBe(550);
    expect(partial.isFullySettled).toBe(false);

    const full = calculateSettlement(1000, 1000, 'INR');
    expect(full.remainingDebt).toBe(0);
    expect(full.isFullySettled).toBe(true);

    const overpay = calculateSettlement(500, 600, 'INR');
    expect(overpay.remainingDebt).toBe(0);
    expect(overpay.isFullySettled).toBe(true);
  });

  it('calculates user balance summary accurately', () => {
    const expense: Expense = {
      id: 'e1',
      title: 'Dinner',
      totalAmount: 1200,
      currency: 'INR',
      date: '2026-11-01',
      category: 'Food',
      splitMethod: 'equally',
      createdBy: 'uA',
      createdAt: '2026-11-01T10:00:00Z',
      participants: [
        { userId: 'uA', name: 'Alice', paidAmount: 1200, shareAmount: 400, netBalance: 800 },
        { userId: 'uB', name: 'Bob', paidAmount: 0, shareAmount: 400, netBalance: -400 },
        { userId: 'uC', name: 'Charlie', paidAmount: 0, shareAmount: 400, netBalance: -400 },
      ],
    };

    const aliceSummary = calculateUserBalance('uA', [expense], [], 'INR');
    expect(aliceSummary.totalBalance).toBe(800);
    expect(aliceSummary.youOwe).toBe(0);
    expect(aliceSummary.youAreOwed).toBe(800);

    const bobSummary = calculateUserBalance('uB', [expense], [], 'INR');
    expect(bobSummary.totalBalance).toBe(-400);
    expect(bobSummary.youOwe).toBe(400);
    expect(bobSummary.youAreOwed).toBe(0);
  });

  it('correctly maps user by case-insensitive name / contact alias (e.g. KD vs Kd)', () => {
    // 5000 expense paid by Raja, split between Raja, Priya, Kd, Rohan
    const expense: Expense = {
      id: 'exp_manali_1',
      title: 'Room rent',
      totalAmount: 5000,
      currency: 'INR',
      date: '2026-11-11',
      category: 'Rent',
      splitMethod: 'equally',
      createdBy: 'usr_raja',
      createdAt: '2026-11-11T10:00:00Z',
      participants: [
        { userId: 'usr_raja', name: 'Raja', paidAmount: 5000, shareAmount: 1250, netBalance: 3750 },
        { userId: 'usr_priya', name: 'Priya Patel', paidAmount: 0, shareAmount: 1250, netBalance: -1250 },
        { userId: 'contact_kd_alias', name: 'Kd', paidAmount: 0, shareAmount: 1250, netBalance: -1250 },
        { userId: 'usr_rohan', name: 'Rohan Mehta', paidAmount: 0, shareAmount: 1250, netBalance: -1250 },
      ],
    };

    const currentLoggedInUser = {
      id: 'usr_kd_actual_id',
      name: 'KD',
      email: 'kd@gmail.com',
    };

    // Before, without currentUser matching, KD would get 0 because userId was contact_kd_alias
    const kdSummary = calculateUserBalance(
      currentLoggedInUser.id,
      [expense],
      [],
      'INR',
      currentLoggedInUser
    );

    expect(kdSummary.totalBalance).toBe(-1250);
    expect(kdSummary.youOwe).toBe(1250);
    expect(kdSummary.youAreOwed).toBe(0);
  });

  it('correctly calculates peopleYouOwe with Raja when multiple shared expenses occur', () => {
    // Expense 1: Raja paid 5000 for Raja, Priya, Kd, Rohan (Kd share 1250)
    const exp1: Expense = {
      id: 'e1',
      title: 'Room rent',
      groupId: 'grp_manali',
      groupName: 'Manali',
      totalAmount: 5000,
      currency: 'INR',
      date: '2026-11-11',
      category: 'Rent',
      splitMethod: 'equally',
      createdBy: 'usr_raja',
      createdAt: '2026-11-11T10:00:00Z',
      participants: [
        { userId: 'usr_raja', name: 'Raja', paidAmount: 5000, shareAmount: 1250, netBalance: 3750 },
        { userId: 'usr_priya', name: 'Priya Patel', paidAmount: 0, shareAmount: 1250, netBalance: -1250 },
        { userId: 'contact_kd_alias', name: 'Kd', paidAmount: 0, shareAmount: 1250, netBalance: -1250 },
        { userId: 'usr_rohan', name: 'Rohan Mehta', paidAmount: 0, shareAmount: 1250, netBalance: -1250 },
      ],
    };

    // Expense 2: KD paid 300 for KD and Raja (Raja share 150)
    // So KD owes Raja 1250 - 150 = 1100 net!
    const exp2: Expense = {
      id: 'e2',
      title: 'Snacks',
      groupId: 'grp_manali',
      groupName: 'Manali',
      totalAmount: 300,
      currency: 'INR',
      date: '2026-11-11',
      category: 'Food',
      splitMethod: 'equally',
      createdBy: 'usr_kd_actual_id',
      createdAt: '2026-11-11T12:00:00Z',
      participants: [
        { userId: 'usr_kd_actual_id', name: 'KD', paidAmount: 300, shareAmount: 150, netBalance: 150 },
        { userId: 'usr_raja', name: 'Raja', paidAmount: 0, shareAmount: 150, netBalance: -150 },
      ],
    };

    const currentLoggedInUser = {
      id: 'usr_kd_actual_id',
      name: 'KD',
      email: 'kd@gmail.com',
    };

    const groups: Group[] = [
      {
        id: 'grp_manali',
        name: 'Manali',
        category: 'Trip',
        currency: 'INR',
        createdBy: 'usr_raja',
        createdAt: '2026-11-10T10:00:00Z',
        totalSpending: 5300,
        userBalance: -1100,
        members: [
          { userId: 'usr_raja', name: 'Raja', email: 'raja@example.com', role: 'admin', joinedAt: '2026-11-10T10:00:00Z' },
          { userId: 'usr_kd_actual_id', name: 'KD', email: 'kd@gmail.com', role: 'member', joinedAt: '2026-11-10T10:00:00Z' },
        ],
      },
    ];

    const { peopleYouOwe, peopleWhoOweYou } = getPeopleDebts(
      [exp1, exp2],
      [],
      [],
      groups,
      'INR',
      currentLoggedInUser
    );

    expect(peopleYouOwe.length).toBe(1);
    expect(peopleYouOwe[0].name).toBe('Raja');
    expect(peopleYouOwe[0].amount).toBe(1100);
    expect(peopleYouOwe[0].groupName).toBe('Manali');
    expect(peopleYouOwe[0].upiId).toBe('raja@okaxis');
    expect(peopleWhoOweYou.length).toBe(0);
  });

  it('correctly formats money with formatMoney without double minus signs', () => {
    expect(formatMoney(-1100, 'INR')).toBe('-₹1,100.00');
    expect(formatMoney(-1100, 'INR', { showSign: true })).toBe('-₹1,100.00');
    expect(formatMoney(1100, 'INR', { showSign: true })).toBe('+₹1,100.00');
    expect(formatMoney(1100, 'INR')).toBe('₹1,100.00');
    expect(formatMoney(-1100, 'INR', { absolute: true })).toBe('₹1,100.00');
  });

  it('merges duplicate friend IDs and clears debt to 0 without flipping on settlement', () => {
    const exp: Expense = {
      id: 'exp_priya',
      title: 'Tea',
      totalAmount: 350,
      currency: 'INR',
      date: '2026-11-30',
      category: 'Food',
      splitMethod: 'equally',
      createdBy: 'usr_kd',
      createdAt: '2026-11-30T10:00:00Z',
      participants: [
        { userId: 'usr_kd', name: 'KD', paidAmount: 350, shareAmount: 175, netBalance: 175 },
        { userId: 'usr_priya_1', name: 'Priya Patel', paidAmount: 0, shareAmount: 175, netBalance: -175 },
      ],
    };

    const friends: Friend[] = [
      {
        id: 'f1',
        userId: 'usr_priya_1',
        name: 'Priya Patel',
        email: 'priya.patel@example.com',
        netBalance: -175, // stale/inverted friend balance should not create phantom debt
        currency: 'INR',
        createdAt: '2026-11-30T00:00:00Z',
      },
      {
        id: 'f2',
        userId: 'usr_priya_2',
        name: 'Priya Patel',
        email: 'priya.patel@example.com',
        netBalance: 0,
        currency: 'INR',
        createdAt: '2026-11-30T00:00:00Z',
      },
    ];

    const settlement: Settlement = {
      id: 'set_priya',
      payerId: 'usr_priya_2',
      payerName: 'Priya Patel',
      receiverId: 'usr_kd',
      receiverName: 'KD',
      amount: 175,
      currency: 'INR',
      paymentMethod: 'UPI',
      status: 'CONFIRMED',
      date: '2026-11-30',
      createdAt: '2026-11-30T12:00:00Z',
    };

    const currentUser = { id: 'usr_kd', name: 'KD', email: 'kd@example.com' };
    const { peopleYouOwe, peopleWhoOweYou } = getPeopleDebts(
      [exp],
      [settlement],
      friends,
      [],
      'INR',
      currentUser
    );

    expect(peopleYouOwe).toHaveLength(0);
    expect(peopleWhoOweYou).toHaveLength(0);
  });

  it('preserves group owe amount separately when another group owes you more', () => {
    const expFlat: Expense = {
      id: 'exp_flat',
      title: 'Flat rent',
      groupId: 'grp_flat',
      groupName: 'flat rent',
      totalAmount: 2400,
      currency: 'INR',
      date: '2026-11-30',
      category: 'Rent',
      splitMethod: 'equally',
      createdBy: 'usr_rohan',
      createdAt: '2026-11-30T10:00:00Z',
      participants: [
        { userId: 'usr_rohan', name: 'Rohan', paidAmount: 2400, shareAmount: 1200, netBalance: 1200 },
        { userId: 'usr_kd', name: 'KD', paidAmount: 0, shareAmount: 1200, netBalance: -1200 },
      ],
    };

    const expManali: Expense = {
      id: 'exp_manali',
      title: 'Hotel',
      groupId: 'grp_manali',
      groupName: 'Manali',
      totalAmount: 4000,
      currency: 'INR',
      date: '2026-11-30',
      category: 'Travel',
      splitMethod: 'equally',
      createdBy: 'usr_kd',
      createdAt: '2026-11-30T11:00:00Z',
      participants: [
        { userId: 'usr_kd', name: 'KD', paidAmount: 4000, shareAmount: 2000, netBalance: 2000 },
        { userId: 'usr_priya', name: 'Priya', paidAmount: 0, shareAmount: 2000, netBalance: -2000 },
      ],
    };

    const currentUser = { id: 'usr_kd', name: 'KD', email: 'kd@example.com' };
    const { peopleYouOwe, peopleWhoOweYou } = getPeopleDebts(
      [expFlat, expManali],
      [],
      [],
      [],
      'INR',
      currentUser
    );

    expect(peopleYouOwe).toHaveLength(1);
    expect(peopleYouOwe[0].name).toBe('Rohan');
    expect(peopleYouOwe[0].amount).toBe(1200);

    expect(peopleWhoOweYou).toHaveLength(1);
    expect(peopleWhoOweYou[0].name).toBe('Priya');
    expect(peopleWhoOweYou[0].amount).toBe(2000);
  });
});


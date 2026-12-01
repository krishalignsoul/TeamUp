const bcrypt = require('bcryptjs');
const {
  User,
  Match,
  Sport,
  Ground,
  Admin,
  TurfBooking,
  Tournament,
  Rating,
  TurfOwner,
  Offer,
  TournamentInquiry,
} = require('./models');

const DEFAULT_WEBSITE_REVIEWS = [
  {
    rating: 5,
    feedback: 'TeamUp has made neighborhood sports so easy! In just five minutes, I organized a 5v5 football match and booked our turf ground. Best community sports app!',
    review: 'TeamUp has made neighborhood sports so easy! In just five minutes, I organized a 5v5 football match and booked our turf ground. Best community sports app!',
    name: 'Renée Whitfield',
    location: 'Verified resident • Bopal, Ahmedabad',
    sport: 'Box Cricket 7v7',
    category: 'Turf Booking & Match Finding',
  },
  {
    rating: 5,
    feedback: 'We needed two players for our 5v5 turf football match at 9 PM on Tuesday. Posted on TeamUp and within fifteen minutes two strikers joined our squad. Extremely helpful website!',
    review: 'We needed two players for our 5v5 turf football match at 9 PM on Tuesday. Posted on TeamUp and within fifteen minutes two strikers joined our squad. Extremely helpful website!',
    name: 'Rohan Verma',
    location: 'Verified player • Koramangala, Bangalore',
    sport: 'Football 5v5',
    category: 'Player Matching',
  },
  {
    rating: 5,
    feedback: 'As someone who recently moved for work, finding consistent badminton partners felt impossible. TeamUp matched me with players just two blocks away. Very helpful project!',
    review: 'As someone who recently moved for work, finding consistent badminton partners felt impossible. TeamUp matched me with players just two blocks away. Very helpful project!',
    name: 'Ananya Sharma',
    location: 'Verified player • Andheri West, Mumbai',
    sport: 'Badminton Doubles',
    category: 'Community Building',
  },
];

const seedProjectRatingsIfEmpty = async () => {
  try {
    const count = await Rating.countDocuments();
    if (count === 0) {
      await Rating.insertMany(DEFAULT_WEBSITE_REVIEWS);
      console.log(' Seeded default website/project helpfulness ratings.');
    }
  } catch (err) {
    console.error('Could not seed project ratings:', err.message);
  }
};

const syncUpcomingMatchDates = async () => {
  try {
    const now = new Date();
    const pastMatches = await Match.find({ match_date: { $lt: now } }).sort({ match_date: 1 });
    const futureCount = await Match.countDocuments({ match_date: { $gte: now } });
    console.log(` Matches in DB: ${futureCount} upcoming, ${pastMatches.length} past`);

    if (futureCount < 20 && pastMatches.length > 0) {
      console.log(' Rolling forward past seeded matches into upcoming dates starting from today...');
      const keepPast = Math.min(20, Math.floor(pastMatches.length * 0.15));
      const toShift = pastMatches.slice(keepPast);

      for (let i = 0; i < toShift.length; i++) {
        const m = toShift[i];
        const daysAhead = Math.floor(i / 4);
        const newDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead, 9 + (i % 8), 0, 0);
        await Match.updateOne({ _id: m._id }, { $set: { match_date: newDate } });
      }
      console.log(` Shifted ${toShift.length} matches to upcoming dates (${now.toLocaleDateString()} onwards)`);
    }
  } catch (err) {
    console.error('Error syncing match dates:', err.message);
  }
};

const syncTurfOwnersAndOffers = async () => {
  try {
    const ownerCount = await TurfOwner.countDocuments();
    let owner1, owner2;

    if (ownerCount === 0) {
      const hashedPassword = await bcrypt.hash('Owner@123', 10);
      owner1 = await TurfOwner.create({
        name: 'Rajesh Patel',
        email: 'rajesh.arena@teamup.com',
        phone: '+91 98251 12345',
        password: hashedPassword,
        profilePhoto: '/photo/user/avatar1.jpg',
        businessName: 'Elite Sports Arena Pvt Ltd',
        businessAddress: 'Plot 42, Ring Road, Ahmedabad, Gujarat',
        gstNumber: '24ABCDE1234F1Z5',
        bankDetails: {
          accountHolderName: 'Elite Sports Arena Pvt Ltd',
          accountNumber: '918237465019',
          ifsc: 'HDFC0001234',
          upiId: 'elitesports@hdfcbank',
        },
        kycStatus: 'verified',
        kycDocuments: ['https://placehold.co/600x400/png?text=KYC+Doc+1'],
        isActive: true,
        lastLoginAt: new Date(),
      });

      owner2 = await TurfOwner.create({
        name: 'Vikram Singh',
        email: 'vikram.turf@teamup.com',
        phone: '+91 98765 43210',
        password: hashedPassword,
        profilePhoto: '/photo/user/avatar2.jpg',
        businessName: 'Apex Champions Turf Club',
        businessAddress: 'Sector 21, Gandhinagar, Gujarat',
        gstNumber: '24WXYZ9876A1Z2',
        bankDetails: {
          accountHolderName: 'Apex Champions Turf Club',
          accountNumber: '50100234567890',
          ifsc: 'ICIC0005678',
          upiId: 'apexturf@icici',
        },
        kycStatus: 'verified',
        kycDocuments: ['https://placehold.co/600x400/png?text=KYC+Doc+2'],
        isActive: true,
        lastLoginAt: new Date(),
      });
      console.log(' Seeded 2 sample TurfOwners');
    } else {
      owner1 = await TurfOwner.findOne({ email: 'rajesh.arena@teamup.com' }) || await TurfOwner.findOne();
      owner2 = await TurfOwner.findOne({ email: 'vikram.turf@teamup.com' }) || owner1;
    }

    if (owner1) {
      const otherGrounds = await Ground.find({ ownerId: owner1._id });
      for (const og of otherGrounds) {
        const gn = og.ground_name || og.name || '';
        if (!gn.includes('Green Turf') && !gn.includes('City Sports')) {
          await Ground.updateOne({ _id: og._id }, { $unset: { ownerId: 1 } });
        }
      }

      const rajeshGrounds = await Ground.find({
        $or: [
          { ground_name: /Green Turf Arena/i },
          { name: /Green Turf Arena/i },
          { ground_name: /City Sports Complex/i },
          { name: /City Sports Complex/i },
        ],
      });

      for (const g of rajeshGrounds) {
        await Ground.updateOne(
          { _id: g._id },
          { $set: { ownerId: owner1._id, approvalStatus: 'approved', status: 'Active' } }
        );
      }

      if (owner2) {
        const vikramGrounds = await Ground.find({ ownerId: owner2._id });
        for (const vg of vikramGrounds) {
          const gn = vg.ground_name || vg.name || '';
          if (!gn.includes('Apex Badminton')) {
            await Ground.updateOne({ _id: vg._id }, { $unset: { ownerId: 1 } });
          }
        }

        await Ground.updateMany(
          { $or: [{ ground_name: /Apex Badminton/i }, { name: /Apex Badminton/i }] },
          { $set: { ownerId: owner2._id, approvalStatus: 'approved', status: 'Active' } }
        );
      }

      console.log(' Cleaned up ground ownership: Rajesh Patel has 2 arenas (Green Turf Arena & City Sports Complex).');
    }

    const offerCount = await Offer.countDocuments();
    if (offerCount === 0 && owner1) {
      const firstGround = await Ground.findOne();
      if (firstGround) {
        await Offer.create({
          turfId: firstGround._id,
          ownerId: owner1._id,
          title: 'Weekend 20% Off',
          description: 'Get 20% off on weekend matches and practice sessions!',
          bannerImage: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
          code: 'WEEKEND20',
          discountType: 'percentage',
          discountValue: 20,
          maxDiscountAmount: 300,
          minBookingAmount: 800,
          validFrom: new Date(Date.now() - 7 * 86400000),
          validTo: new Date(Date.now() + 60 * 86400000),
          applicableDays: [0, 6],
          applicableSlots: [{ start: '06:00', end: '23:00' }],
          usageLimit: 100,
          perUserLimit: 2,
          usedCount: 5,
          firstBookingOnly: false,
          isActive: true,
        });

        await Offer.create({
          turfId: firstGround._id,
          ownerId: owner2 ? owner2._id : owner1._id,
          title: 'Welcome First Game Flat ₹100 Off',
          description: 'Flat ₹100 discount on your inaugural turf reservation.',
          bannerImage: 'https://images.unsplash.com/photo-1529900240041-52c10c42f8dd?auto=format&fit=crop&w=800&q=80',
          code: 'WELCOME100',
          discountType: 'flat',
          discountValue: 100,
          maxDiscountAmount: 100,
          minBookingAmount: 500,
          validFrom: new Date(Date.now() - 14 * 86400000),
          validTo: new Date(Date.now() + 90 * 86400000),
          applicableDays: [],
          applicableSlots: [],
          usageLimit: 200,
          perUserLimit: 1,
          usedCount: 12,
          firstBookingOnly: true,
          isActive: true,
        });
        console.log(' Seeded sample Offers (WEEKEND20, WELCOME100)');
      }
    }

    const bookingsNeedingUpdate = await TurfBooking.find({ originalAmount: { $exists: false } });
    for (const b of bookingsNeedingUpdate) {
      const amt = b.amount || 800;
      await TurfBooking.updateOne(
        { _id: b._id },
        { $set: { originalAmount: amt, discountAmount: 0, offerId: null } }
      );
    }

    if (TournamentInquiry && (await TournamentInquiry.countDocuments()) === 0 && owner1) {
      const rajeshTurf1 = await Ground.findOne({ $or: [{ ground_name: /Green Turf Arena/i }, { name: /Green Turf Arena/i }] });
      const rajeshTurf2 = await Ground.findOne({ $or: [{ ground_name: /City Sports Complex/i }, { name: /City Sports Complex/i }] });

      await TournamentInquiry.create([
        {
          inquiryId: 'TRN-819204',
          turfId: rajeshTurf1 ? rajeshTurf1._id : null,
          ground_name: rajeshTurf1 ? (rajeshTurf1.ground_name || rajeshTurf1.name) : 'Green Turf Arena',
          city: 'Surat',
          ownerId: owner1._id,
          ownerEmail: owner1.email,
          tournamentName: 'Surat Premier Box Cricket Cup 2026',
          sport: 'Cricket',
          expectedTeams: '16 Teams',
          tournamentType: 'League + Knockout',
          startDate: '2026-12-05',
          durationDays: '2 Days (Sat - Sun Weekend)',
          organizerName: 'Sameer Joshi',
          organizerPhone: '+91 98251 44556',
          organization: 'L&T Infotech Sports Committee',
          services: ['Umpires / Referees', 'Trophies & Medals', 'Commentary & PA System', 'Live Digital Scoring / LED'],
          notes: 'Need morning to late night slot booking with trophy presentation stage.',
          status: 'pending',
          quotedPrice: 32000,
        },
        {
          inquiryId: 'TRN-741982',
          turfId: rajeshTurf2 ? rajeshTurf2._id : null,
          ground_name: rajeshTurf2 ? (rajeshTurf2.ground_name || rajeshTurf2.name) : 'City Sports Complex',
          city: 'Ahmedabad',
          ownerId: owner1._id,
          ownerEmail: owner1.email,
          tournamentName: 'Gujarat Youth 5v5 Futsal Championship',
          sport: 'Football',
          expectedTeams: '12 Teams',
          tournamentType: 'Direct Knockout',
          startDate: '2026-12-12',
          durationDays: '1 Full Day (8 Hours)',
          organizerName: 'Aditya Desai',
          organizerPhone: '+91 99881 22334',
          organization: 'Surat Football Club',
          services: ['Umpires / Referees', 'Trophies & Medals', 'Refreshments & Energy Drinks'],
          notes: 'Looking for 5v5 goal posts, referee setup, and bibs for 12 squads.',
          status: 'contacted',
          quotedPrice: 18500,
        },
        {
          inquiryId: 'TRN-630192',
          turfId: rajeshTurf1 ? rajeshTurf1._id : null,
          ground_name: rajeshTurf1 ? (rajeshTurf1.ground_name || rajeshTurf1.name) : 'Green Turf Arena',
          city: 'Surat',
          ownerId: owner1._id,
          ownerEmail: owner1.email,
          tournamentName: 'Inter-College Box Cricket League',
          sport: 'Cricket',
          expectedTeams: '8 Teams',
          tournamentType: 'Weekend Series',
          startDate: '2026-12-19',
          durationDays: '2 Days (Sat - Sun Weekend)',
          organizerName: 'Pooja Patel',
          organizerPhone: '+91 97240 88990',
          organization: 'SVNIT Sports Council',
          services: ['Umpires / Referees', 'Live Digital Scoring / LED'],
          notes: 'Student league; advance payment ready.',
          status: 'accepted',
          quotedPrice: 24000,
        },
      ]);
      console.log(' Seeded 3 sample Tournament Inquiries for Rajesh Patel');
    }

    if (Tournament && (await Tournament.countDocuments()) === 0) {
      const rajeshTurf1 = await Ground.findOne({ $or: [{ ground_name: /Green Turf Arena/i }, { name: /Green Turf Arena/i }] });
      const cricketSport = await Sport.findOne({ sport_name: /Cricket/i });
      const footballSport = await Sport.findOne({ sport_name: /Football/i });
      const sampleAdminUser = await User.findOne();

      if (rajeshTurf1) {
        await Tournament.create([
          {
            turfId: rajeshTurf1._id,
            createdBy: sampleAdminUser ? sampleAdminUser._id : null,
            title: 'Surat Champions Premier League 2026',
            sportId: cricketSport ? cricketSport._id : null,
            startDate: new Date('2026-11-25'),
            endDate: new Date('2026-11-27'),
            maxTeams: 8,
            entryFee: 2500,
            prize: '₹25,000 Cash Prize + Winner Trophy + Medals',
            status: 'upcoming',
            coverPhoto: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80',
            photos: [
              'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1531415074868-036b1c57e329?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=1200&q=80',
            ],
            description: 'Annual inter-city box cricket premier championship organized under 400 Lux night floodlights with live PA commentary, digital LED scoreboard, and branded tournament kits.',
            format: '8v8 Box Cricket • 6 Overs per Match • Knockout + Grand Finale',
            rules: [
              '8 playing members per team (max 10 players in registered squad)',
              '6 overs per innings; maximum 2 overs per bowler',
              'Direct hit over boundary net is out; roof net deflection counts as 1 run',
              'Certified state panel umpires; umpire decisions are final',
            ],
            teamsList: [
              'Surat Strikers', 'Vesu Super Kings', 'Varachha Blasters', 'Adajan Warriors',
              'Katargam Knights', 'Athwa All-Stars', 'Rander Royals', 'City Smashers',
            ],
          },
          {
            turfId: rajeshTurf1._id,
            createdBy: sampleAdminUser ? sampleAdminUser._id : null,
            title: 'Night Turf Football Knockout Cup',
            sportId: footballSport ? footballSport._id : null,
            startDate: new Date('2026-11-10'),
            endDate: new Date('2026-11-12'),
            maxTeams: 12,
            entryFee: 1500,
            prize: '₹15,000 Cash Prize + Winner Medals',
            status: 'completed',
            winner: 'Vesu FC (Champions)',
            runnerUp: 'Surat United (Runners Up)',
            coverPhoto: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
            photos: [
              'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1200&q=80',
            ],
            description: 'Fast-paced 5v5 night football knockout tournament with 12 top amateur and corporate clubs across South Gujarat. High intensity matches under full floodlights.',
            format: '5v5 Futsal / Turf Soccer • 20 Mins (10 min halves) • Direct Knockout',
            rules: [
              '5 players on turf + 3 rolling substitutes allowed',
              '10 minutes each half with 3-minute half-time break',
              'No slide tackles; rubber stud shoes only',
              'Tied games decided directly by 3-kick penalty shootouts',
            ],
            teamsList: [
              'Vesu FC', 'Surat United', 'Dumas Dynamos', 'Tapi Titans',
              'Althan Athletic', 'Ghod Dod Rangers', 'Pal Panthers', 'Chikhli City',
            ],
          },
          {
            turfId: rajeshTurf1._id,
            createdBy: sampleAdminUser ? sampleAdminUser._id : null,
            title: 'Gujarat Corporate Super League 2026',
            sportId: cricketSport ? cricketSport._id : null,
            startDate: new Date('2026-11-18'),
            endDate: new Date('2026-11-22'),
            maxTeams: 8,
            entryFee: 2000,
            prize: '₹20,000 Cash Prize + Corporate Trophy',
            status: 'ongoing',
            coverPhoto: 'https://images.unsplash.com/photo-1519766304817-4f37bda74a29?auto=format&fit=crop&w=1200&q=80',
            photos: [
              'https://images.unsplash.com/photo-1519766304817-4f37bda74a29?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=1200&q=80',
              'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&w=1200&q=80',
            ],
            description: 'Exclusive multi-firm corporate cricket and fitness league featuring corporate employees from leading tech and industrial companies.',
            format: 'Corporate Round-Robin League followed by Semi-Finals & Grand Finale',
            rules: [
              'All players must carry valid company ID verification',
              'Fair-play and sportsmanship guidelines enforced by match referees',
              'Win = 2 points, Tie = 1 point, Loss = 0 points',
            ],
            teamsList: [
              'L&T Tech Warriors', 'Reliance Giants', 'Adani Aces', 'Infosys Icons',
              'HDFC Bank XI', 'TCS Challengers', 'Torrent Tigers', 'Zydus Squad',
            ],
          },
        ]);
        console.log(' Seeded 3 sample Tournaments for Green Turf Arena');
      }
    }

    if ((await Admin.countDocuments()) <= 1) {
      const defaultPassword = await bcrypt.hash('Admin@123', 10);
      const sampleColleagues = [
        {
          full_name: 'Priya Sharma', username: 'priya.sharma', email: 'priya.sharma@teamup.com',
          password: defaultPassword, role: 'Partner Relations Lead', designation: 'Turf Operations Manager',
          department: 'Partner Relations', mobile: '+91 98250 88771',
          profile_photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
          status: 'Active',
        },
        {
          full_name: 'Aarav Mehta', username: 'aarav.mehta', email: 'aarav.mehta@teamup.com',
          password: defaultPassword, role: 'Tournament Coordinator', designation: 'Events Lead',
          department: 'Events & Tournaments', mobile: '+91 97123 44556',
          profile_photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
          status: 'Active',
        },
        {
          full_name: 'Ananya Patel', username: 'ananya.patel', email: 'ananya.patel@teamup.com',
          password: defaultPassword, role: 'Community Lead', designation: 'Customer Experience Manager',
          department: 'Community & Support', mobile: '+91 98980 11223',
          profile_photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          status: 'Active',
        },
        {
          full_name: 'Rohan Verma', username: 'rohan.verma', email: 'rohan.verma@teamup.com',
          password: defaultPassword, role: 'Financial Analyst', designation: 'Billing & Payouts Specialist',
          department: 'Finance & Accounts', mobile: '+91 98450 99881',
          profile_photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
          status: 'Active',
        },
      ];

      for (const col of sampleColleagues) {
        if (!(await Admin.findOne({ email: col.email }))) {
          await Admin.create(col);
        }
      }
      console.log(' Seeded platform colleagues');
    }

    await Admin.updateMany(
      { role: { $exists: false } },
      { $set: { role: 'Super Administrator', designation: 'Head of Operations', department: 'Leadership' } }
    );
  } catch (err) {
    console.error('Error syncing turf owners & offers:', err.message);
  }
};

module.exports = {
  seedProjectRatingsIfEmpty,
  syncUpcomingMatchDates,
  syncTurfOwnersAndOffers,
};

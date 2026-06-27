import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc, 
  getDoc,
  query,
  where,
  orderBy
} from "firebase/firestore";
import { db } from "./firebase";
import { Issue, UserProfile, Comment, IssueStatus, IssuePriority } from "../types";

// Seed data to make sure app shows elegant realistic data even if Firestore is completely empty
const SEED_ISSUES: Issue[] = [
  {
    id: "seed-1",
    title: "Crater-sized Pothole Near Primary School",
    description: "A huge pothole has formed right at the entrance crossing of City High. It is filled with muddy water, making it invisible at night. Two schoolchildren on bicycles fell here yesterday.",
    image: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=400&q=80",
    latitude: 37.7749,
    longitude: -122.4194,
    aiCategory: "Road Damage",
    aiPriority: "High",
    aiDepartment: "Road Maintenance",
    aiImpactScore: 92,
    aiSummary: "Large deep pothole directly in school pedestrian zone causing hazard and minor injuries.",
    status: "Verified",
    userId: "user-charles",
    userName: "Charles Henderson",
    userEmail: "charles.h@gmail.com",
    createdDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    upvotes: ["user-sarah", "user-admin", "user-clara"],
    verifications: ["user-sarah", "user-clara"],
    comments: [
      {
        id: "c-1",
        userId: "user-sarah",
        userName: "Sarah Jenkins",
        commentText: "I witnessed the bicycle accident! This is extremely dangerous. Needs urgent patching.",
        createdDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "c-2",
        userId: "user-admin",
        userName: "Chief Admin Municipal",
        commentText: "Our inspector has verified this report. Crew scheduled to patch on Wednesday morning.",
        createdDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    id: "seed-2",
    title: "Severe Water Pipeline Burst and Flooding",
    description: "Main water supply pipe has cracked close to Central Market. Clean drinking water has been gushing out at high pressure for details of 12 hours, flooding nearby grocery shops.",
    image: "https://images.unsplash.com/photo-1542044896530-05d85be9b11a?auto=format&fit=crop&w=400&q=80",
    latitude: 37.7833,
    longitude: -122.4167,
    aiCategory: "Water Leakage",
    aiPriority: "High",
    aiDepartment: "Water Supply",
    aiImpactScore: 88,
    aiSummary: "Pressurized mainline leak flooding street-level commerce and wasting municipal clean water.",
    status: "In Progress",
    userId: "user-sarah",
    userName: "Sarah Jenkins",
    userEmail: "sarah.j@gmail.com",
    createdDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    assignedWorkerId: "worker-water",
    assignedWorkerName: "Suresh Patel",
    assignmentTimestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    upvotes: ["user-charles", "user-clara"],
    verifications: ["user-charles"],
    comments: [
      {
        id: "c-3",
        userId: "user-admin",
        userName: "Chief Admin Municipal",
        commentText: "Water Supply team has shut off valve 4B and excavation is in progress to swap the valve.",
        createdDate: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    id: "seed-3",
    title: "Toxic Waste Pile and Plastic Accumulation",
    description: "An illegal commercial waste dump has cropped up beside Greenwood Play Park. Construction debris, plastics, and electronic waste are being discarded overnight here.",
    image: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=400&q=80",
    latitude: 37.7699,
    longitude: -122.4468,
    aiCategory: "Waste Management",
    aiPriority: "Medium",
    aiDepartment: "Sanitation",
    aiImpactScore: 68,
    aiSummary: "Illegal rubbish accumulation near recreational reserve causing toxic footprint and odor.",
    status: "Reported",
    userId: "user-clara",
    userName: "Clara Oswald",
    userEmail: "clara.o@outlook.com",
    createdDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    upvotes: ["user-charles", "user-sarah"],
    verifications: [],
    comments: []
  },
  {
    id: "seed-4",
    title: "Broken Streetlight Hanging by Wires",
    description: "The heavy metal streetlight casing on 5th avenue block was struck by a delivery truck. It is currently hanging support-less by its internal copper power cables 15 feet over traffic.",
    image: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=400&q=80",
    latitude: 37.7599,
    longitude: -122.4368,
    aiCategory: "Streetlight Failure",
    aiPriority: "High",
    aiDepartment: "Electrical Department",
    aiImpactScore: 84,
    aiSummary: "Damaged structural streetlight pole swinging suspended over roadway posing crash hazard.",
    status: "Verified",
    userId: "user-charles",
    userName: "Charles Henderson",
    userEmail: "charles.h@gmail.com",
    createdDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    upvotes: ["user-clara"],
    verifications: ["user-clara", "user-sarah"],
    comments: []
  },
  {
    id: "seed-5",
    title: "Clogged Stormwater Drain Causing Standing Pool",
    description: "During light rain, the corner drain of Broadway Avenue fully floods. The grill is entirely choked with leaves and plastic containers, causing a 6-inch pool of dirty stagnant water.",
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=400&q=80",
    latitude: 37.8000,
    longitude: -122.4200,
    aiCategory: "Drainage Problem",
    aiPriority: "Low",
    aiDepartment: "Public Works",
    aiImpactScore: 35,
    aiSummary: "Silt and rubbish blockage causing localized stagnation and breeding area for mosquitos.",
    status: "Resolved",
    userId: "user-sarah",
    userName: "Sarah Jenkins",
    userEmail: "sarah.j@gmail.com",
    createdDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    assignedWorkerId: "worker-publicworks",
    assignedWorkerName: "Ramesh Chand",
    assignmentTimestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    upvotes: ["user-charles"],
    verifications: ["user-charles"],
    comments: [
      {
        id: "c-4",
        userId: "user-admin",
        userName: "Chief Admin Municipal",
        commentText: "Resolved. Public Works crew has cleared the intake grill and flushed out sediment blocks.",
        createdDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]
  }
];

const SEED_USERS: UserProfile[] = [
  {
    id: "user-sarah",
    name: "Sarah Jenkins",
    email: "sarah.j@gmail.com",
    role: "Citizen",
    points: 112,
    badges: ["Community Helper", "Local Guardian", "Community Hero"]
  },
  {
    id: "user-charles",
    name: "Charles Henderson",
    email: "charles.h@gmail.com",
    role: "Citizen",
    points: 145,
    badges: ["Community Helper", "Local Guardian", "Community Hero", "Civic Champion"]
  },
  {
    id: "user-clara",
    name: "Clara Oswald",
    email: "clara.o@outlook.com",
    role: "Citizen",
    points: 38,
    badges: ["Community Helper", "Local Guardian"]
  },
  {
    id: "user-admin",
    name: "System Administrator",
    email: "admin@communityhero.gov",
    role: "Admin",
    points: 300,
    badges: ["Civic Champion"]
  },
  {
    id: "user-worker",
    name: "Dispatch Field Worker",
    email: "worker@communityhero.gov",
    role: "Worker",
    points: 90,
    badges: ["Community Helper", "Local Guardian"]
  },
  {
    id: "user-worker-2",
    name: "North District Patroller",
    email: "patroller@communityhero.gov",
    role: "Worker",
    points: 75,
    badges: ["Community Helper", "Local Guardian"]
  }
];

// Helper to determine badge level
function calculateBadges(points: number): string[] {
  const list = [];
  if (points >= 10) list.push("Community Helper");
  if (points >= 30) list.push("Local Guardian");
  if (points >= 70) list.push("Community Hero");
  if (points >= 120) list.push("Civic Champion");
  return list;
}

// In-memory fallback if Firestore fails or during development
let memoryIssues: Issue[] = [];
let memoryUsers: UserProfile[] = [];

// Initialize local memory arrays from localStorage or seed
try {
  const localIssues = localStorage.getItem("community_hero_issues");
  const localUsers = localStorage.getItem("community_hero_users");
  
  if (localIssues) memoryIssues = JSON.parse(localIssues);
  else {
    memoryIssues = [...SEED_ISSUES];
    localStorage.setItem("community_hero_issues", JSON.stringify(memoryIssues));
  }

  if (localUsers) memoryUsers = JSON.parse(localUsers);
  else {
    memoryUsers = [...SEED_USERS];
    localStorage.setItem("community_hero_users", JSON.stringify(memoryUsers));
  }
} catch (e) {
  memoryIssues = [...SEED_ISSUES];
  memoryUsers = [...SEED_USERS];
}

function saveLocal() {
  try {
    localStorage.setItem("community_hero_issues", JSON.stringify(memoryIssues));
    localStorage.setItem("community_hero_users", JSON.stringify(memoryUsers));
  } catch (e) {
    console.error("Localstorage write error:", e);
  }
}

export const dbService = {
  // GET ALL ISSUES
  async getIssues(): Promise<Issue[]> {
    try {
      const colRef = collection(db, "issues");
      const snap = await getDocs(colRef);
      
      if (snap.empty) {
        console.log("Firestore empty, uploading seed issues to online Firestore and returning them...");
        // upload seed issues to Firestore so the cloud DB is pre-populated
        for (const iss of memoryIssues) {
          await setDoc(doc(db, "issues", iss.id), iss);
        }
        return memoryIssues;
      }

      const issuesList: Issue[] = [];
      let updatedAny = false;
      snap.forEach((docSnap) => {
        let data = docSnap.data() as Issue;
        const oldId = data.assignedWorkerId;
        
        // Repair Active issues that are unassigned or assigned to legacy general worker IDs
        if ((data.status === "In Progress" || data.status === "Resolved" || data.status === "Assigned") && (!data.assignedWorkerId || data.assignedWorkerId === "user-worker" || data.assignedWorkerId === "user-worker-2")) {
          const dept = (data.aiDepartment || "").toLowerCase();
          const cat = (data.aiCategory || "").toLowerCase();
          let newId = "worker-publicworks";
          let newName = "Ramesh Chand";

          if (cat.includes("road") || dept.includes("road") || dept.includes("maintenance")) {
            newId = "worker-road";
            newName = "Raj Kumar";
          } else if (cat.includes("water") || cat.includes("leak") || dept.includes("water") || dept.includes("supply")) {
            newId = "worker-water";
            newName = "Suresh Patel";
          } else if (cat.includes("light") || cat.includes("lamp") || dept.includes("electrical") || dept.includes("electricity") || cat.includes("streetlight")) {
            newId = "worker-electrical";
            newName = "Amit Sharma";
          } else if (cat.includes("waste") || cat.includes("garbage") || cat.includes("trash") || dept.includes("sanitation")) {
            newId = "worker-sanitation";
            newName = "Vijay Singh";
          }

          data.assignedWorkerId = newId;
          data.assignedWorkerName = newName;
          data.assignmentTimestamp = data.assignmentTimestamp || new Date().toISOString();
          updatedAny = true;
          updateDoc(doc(db, "issues", data.id), {
            assignedWorkerId: data.assignedWorkerId,
            assignedWorkerName: data.assignedWorkerName,
            assignmentTimestamp: data.assignmentTimestamp
          }).catch((e) => console.error("Auto-repair unassigned updateDoc failed:", e));
        }
        issuesList.push(data);
      });
      
      // Update memory snapshot and keep sync with local storage
      memoryIssues = issuesList;
      saveLocal();
      return issuesList;
    } catch (err) {
      console.warn("Firestore read failed, returning offline local issues state:", err);
      return memoryIssues;
    }
  },

  // CREATE OR SAVE ISSUE
  async createIssue(issue: Issue): Promise<void> {
    // 1. Add locally
    memoryIssues.push(issue);
    saveLocal();

    // 2. Add online
    try {
      await setDoc(doc(db, "issues", issue.id), issue);
      console.log("Successfully saved issue online with Firestore!");
    } catch (err) {
      console.warn("Could not write issue to Firebase. Saved locally.", err);
    }

    // 3. Award Points to author (10 Points for reporting issue)
    await this.updateUserPoints(issue.userId, 10);
  },

  // UPDATE ISSUE ENTIRE DATA OR STATE
  async updateIssue(issueId: string, updates: Partial<Issue>): Promise<void> {
    // 1. Update locally
    const idx = memoryIssues.findIndex(i => i.id === issueId);
    if (idx !== -1) {
      memoryIssues[idx] = { ...memoryIssues[idx], ...updates };
      saveLocal();
    }

    // 2. Update online
    try {
      const docRef = doc(db, "issues", issueId);
      await updateDoc(docRef, updates as any);
      console.log("Successfully updated issue in Firestore!");
    } catch (err) {
      console.warn("Could not write update of issue to Firestore. Done offline.", err);
    }
  },

  // ADD VERIFICATION
  async verifyIssue(issueId: string, userId: string): Promise<void> {
    const idx = memoryIssues.findIndex(i => i.id === issueId);
    if (idx !== -1) {
      const issue = memoryIssues[idx];
      if (!issue.verifications.includes(userId)) {
        const verifications = [...issue.verifications, userId];
        await this.updateIssue(issueId, { verifications });
        
        // Award points to the verifier (5 Points)
        await this.updateUserPoints(userId, 5);
      }
    }
  },

  // ADD UPVOTE
  async upvoteIssue(issueId: string, userId: string): Promise<void> {
    const idx = memoryIssues.findIndex(i => i.id === issueId);
    if (idx !== -1) {
      const issue = memoryIssues[idx];
      let upvotes = [...issue.upvotes];
      if (upvotes.includes(userId)) {
        // Toggle off
        upvotes = upvotes.filter(id => id !== userId);
      } else {
        // Toggle on
        upvotes.push(userId);
      }
      await this.updateIssue(issueId, { upvotes });
    }
  },

  // ADD COMMENT
  async addComment(issueId: string, authorId: string, authorName: string, text: string): Promise<void> {
    const idx = memoryIssues.findIndex(i => i.id === issueId);
    if (idx !== -1) {
      const issue = memoryIssues[idx];
      const newComment: Comment = {
        id: "c-" + Date.now().toString(),
        userId: authorId,
        userName: authorName,
        commentText: text,
        createdDate: new Date().toISOString()
      };
      
      const comments = [...issue.comments, newComment];
      await this.updateIssue(issueId, { comments });

      // Award points (2 points for commenting)
      await this.updateUserPoints(authorId, 2);
    }
  },

  // USER ACCESSORS
  async getUserProfile(userId: string, defaultName?: string, defaultEmail?: string): Promise<UserProfile> {
    try {
      const docRef = doc(db, "users", userId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const profile = docSnap.data() as UserProfile;
        
        // If the profile has a generic/anonymous name or email-like name, but a real defaultName is provided, update it
        const isGenericName = !profile.name || 
          profile.name === "Anonymous Resident" || 
          profile.name === "Anonymous" || 
          profile.name.includes("@") || 
          profile.name === profile.email.split("@")[0] ||
          profile.name === profile.email.split("@")[0].split(".")[0];

        if (isGenericName && defaultName && defaultName !== "Anonymous Resident" && defaultName !== "") {
          profile.name = defaultName;
          try {
            await setDoc(docRef, profile);
          } catch (e) {
            console.warn("Could not update generic name to real name in Firestore:", e);
          }
        }

        // Update local memory
        const mIdx = memoryUsers.findIndex(u => u.id === userId);
        if (mIdx !== -1) memoryUsers[mIdx] = profile;
        else memoryUsers.push(profile);
        saveLocal();

        return profile;
      }
    } catch (err) {
      console.warn("Firestore user read failed, fallback to local memory state:", err);
    }

    const localIdx = memoryUsers.findIndex(u => u.id === userId);
    if (localIdx !== -1) {
      const u = memoryUsers[localIdx];
      const isGenericName = !u.name || 
        u.name === "Anonymous Resident" || 
        u.name === "Anonymous" || 
        u.name.includes("@") || 
        u.name === u.email.split("@")[0] ||
        u.name === u.email.split("@")[0].split(".")[0];

      if (isGenericName && defaultName && defaultName !== "Anonymous Resident" && defaultName !== "") {
        u.name = defaultName;
        saveLocal();
      }
      return u;
    }

    // Create profile
    const newProfile: UserProfile = {
      id: userId,
      name: defaultName || "Anonymous Resident",
      email: defaultEmail || "resident@city.gov",
      role: defaultEmail?.includes("admin") || defaultName?.toLowerCase().includes("admin") ? "Admin" : "Citizen",
      points: 10,
      badges: ["Community Helper"]
    };

    memoryUsers.push(newProfile);
    saveLocal();

    try {
      await setDoc(doc(db, "users", userId), newProfile);
    } catch (e) {
      console.warn("Could not save new user doc online. Saved in memory.", e);
    }

    return newProfile;
  },

  // UPDATE POINTS SYSTEM
  async updateUserPoints(userId: string, pointsEarned: number): Promise<void> {
    const localIdx = memoryUsers.findIndex(u => u.id === userId);
    if (localIdx !== -1) {
      const u = memoryUsers[localIdx];
      const nextPoints = u.points + pointsEarned;
      const nextBadges = calculateBadges(nextPoints);
      
      u.points = nextPoints;
      u.badges = nextBadges;
      saveLocal();

      try {
        await setDoc(doc(db, "users", userId), u);
        console.log(`Successfully updated ${u.name}'s points online to ${nextPoints}!`);
      } catch (err) {
        console.warn("Could not sync user points to cloud Firestore:", err);
      }
    }
  },

  // UPDATE USER PROFILE GENERAL
  async updateUserProfile(userId: string, data: Partial<UserProfile>): Promise<void> {
    const localIdx = memoryUsers.findIndex(u => u.id === userId);
    if (localIdx !== -1) {
      memoryUsers[localIdx] = { ...memoryUsers[localIdx], ...data };
      saveLocal();
      try {
        await setDoc(doc(db, "users", userId), memoryUsers[localIdx]);
      } catch (err) {
        console.warn("Could not sync user update to cloud Firestore:", err);
      }
    }
  },

  // LEADERBOARD
  async getLeaderboard(): Promise<UserProfile[]> {
    try {
      const colRef = collection(db, "users");
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const usersList: UserProfile[] = [];
        snap.forEach((docSnap) => {
          usersList.push(docSnap.data() as UserProfile);
        });
        memoryUsers = usersList;
        saveLocal();
      }
    } catch (err) {
      console.warn("Firestore users query failed, returning offline memory.", err);
    }

    return [...memoryUsers].sort((a, b) => b.points - a.points);
  },

  // CHECK IF USER EMAIL EXISTS
  async checkUserExists(email: string): Promise<boolean> {
    const cleanEmail = email.toLowerCase().trim();
    // 1. Check local memoryUsers list
    const foundInLocal = memoryUsers.some(u => u.email.toLowerCase().trim() === cleanEmail);
    if (foundInLocal) return true;

    // 2. Check Firestore
    try {
      const colRef = collection(db, "users");
      const q = query(colRef, where("email", "==", cleanEmail));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return true;
      }
    } catch (err) {
      console.warn("Firestore checkUserExists query failed, fallback check:", err);
    }

    // 3. Check clean UID pattern just in case
    try {
      const uid = "user-" + cleanEmail.replace(/[^a-zA-Z0-9]/g, "").slice(0, 15);
      const docRef = doc(db, "users", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return true;
      }
    } catch (err) {
      console.warn("Firestore uid check failed:", err);
    }

    return false;
  }
};

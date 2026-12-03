export const activities = {
    fill: { name: "Fill Ups", number: 1, badge: "/module2/pencil-and-bucket-badges/fill-in-the-blanks-v3.png", description: "What should I say now?", image: "/assets/mascot-fill-card.png" },
    sort: { name: "Sorting Bucket", number: 2, badge: "/module2/pencil-and-bucket-badges/sorting-buckets-v2.png", description: "Put each picture in the right bucket.", image: "/assets/mascot-sort-card.png" },
    yesno: { name: "Yes / No", number: 3, badge: "/assets/badge-yesno-check.png", description: "Is this good manner?", image: "/assets/mascot-yesno-card.png" },
};
export const words = ["Please", "Thank you", "Sorry", "Excuse me", "Hello", "Goodbye"];
const fillImageOrder = [1, 2, 3, 4, 6, 5];
export const fillQuestions = [
    "Zara wants to use a crayon from Kabir's open box and is asking for it.",
    "Sofia hands Malik a pencil and Malik receives it.",
    "Kenji has accidentally bumped the table and Layla's block tower has fallen.",
    "Priya needs to walk past Diego and Wei, who are chatting in the corridor.",
    "Amara arrives in the classroom in the morning with her backpack, and Zara waves to greet her.",
    "At the end of the school day Kabir leaves through the gate with his backpack and waves to Layla, who stays at the gate.",
].map((description, i) => ({ image: `/module2/module2_activities/fillups/fillup_q${fillImageOrder[i]}.png`, answer: words[i], description }));
export const sortQuestions = [
    { text: "Raise your hand to speak", good: true, file: 78 },
    { text: "Shout in the classroom", good: false, file: 90 },
    { text: "Wait in the line", good: true, file: 91 },
    { text: "Run in the corridor", good: false, file: 92 },
    { text: "Share your toys", good: true, file: 94 },
    { text: "Keep your desk tidy", good: true, file: 93 },
].map((q, id) => ({ ...q, id, image: `/module2/module2_activities/sortingbucket/image ${q.file}.png` }));
export const yesnoQuestions = [
    { text: "I say thank you when someone helps me.", good: true },
    { text: "I raise my hand when I want to speak in the classroom.", good: true },
    { text: "I shout out answers without waiting for my turn.", good: false },
    { text: "I push to get to the front of the line.", good: false },
    { text: "I tidy up my toys after I play.", good: true },
    { text: "I interrupt my friend when they are talking.", good: false },
    { text: "I cover my mouth with my elbow when I cough.", good: true },
    { text: "I chew with my mouth open.", good: false },
    { text: "I share my toys with my friends.", good: true },
    { text: "I throw trash on the floor.", good: false },
].map((q, i) => ({ ...q, image: `/module2/module2_activities/yesno/yesno_Q${i + 1}.png` }));
export function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}
export function scoreToStars(correct, attempts) {
    const accuracy = attempts ? correct / attempts : 0;
    return accuracy === 1 ? 3 : accuracy >= .75 ? 2 : accuracy >= .5 ? 1 : 0;
}
export const lessonRoot = "/module2/NeuroNest_Manners_Design_Assets";

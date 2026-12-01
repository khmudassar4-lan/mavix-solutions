
const chatbotData = [

    {
        keywords: ["hello", "hlo", "helo", "hi", "hey", "salam", "assalam", "good morning", "good evening"],
        answer: "Assalam-o-Alaikum! Welcome to Mavix Solutions. How can I help you today?"
    },

        {
        keywords: ["products", "product", "our products", "what products", "your products", "software", "tools"],
        answer: "We offer three products: Mavix Website Upgrader (turn an old website into a modern one), Mavix ContentFlow (social media content automation) and Mavix GymManager (complete gym management software). Visit our Products page or ask me about any of them."
    },

    {
        keywords: ["website upgrader", "upgrader", "upgrade my website", "upgrade website", "old website", "modernize website", "modernise website"],
        answer: "Mavix Website Upgrader turns an old website into a modern, high-performing one. Enter your old website URL and get an upgraded version with a fresh design, better performance and SEO-ready structure. Your upgrade requests are saved in Google Sheets, and it is 100% free to use."
    },

    {
        keywords: ["contentflow", "content flow", "content automation", "social media automation", "auto post", "autopost", "content scheduling", "content generator"],
        answer: "Mavix ContentFlow helps you plan, generate and publish content across your social media platforms automatically. It includes AI content generation, auto scheduling, multi-platform posting and performance tracking. You can start with a free trial. Contact us for pricing."
    },

    {
        keywords: ["gymmanager", "gym manager", "gym management", "gym software", "gym app", "fitness software", "member management"],
        answer: "Mavix GymManager is a complete gym management solution. It covers member management, automated payments, QR code check-in, class and schedule management, reports and analytics, and notifications and reminders. It is cloud based and includes lifetime updates."
    },

    {
        keywords: ["product price", "product pricing", "product cost", "free trial", "demo", "watch demo"],
        answer: "Mavix Website Upgrader is free to use, and Mavix ContentFlow offers a free trial. For GymManager and other pricing details, please contact our team at infomavixsolution@gmail.com or WhatsApp +92 311 9765839."
    },

    {
        keywords: ["about", "company", "mavix", "who are you", "what is mavix"],
        answer: "Mavix Solutions is a digital solutions company focused on helping businesses grow through modern technology, creative design and digital services."
    },

    {
        keywords: ["what do you do", "your work", "your services", "services"],
        answer: "We provide Web Development, Mobile App Development, AI Automation, AI Integrations, Digital Marketing, SEO and Branding & Graphic Design."
    },

    {
        keywords: ["location", "where are you", "office", "address"],
        answer: "Mavix Solutions is based in Pakistan. Please contact our team for further details."
    },

    {
        keywords: ["website", "web development", "web design", "business website"],
        answer: "We develop modern, responsive and professional websites for businesses. We can build business websites, custom websites and landing pages."
    },

    {
        keywords: ["wordpress", "wordpress website", "elementor"],
        answer: "Yes! We offer WordPress website development, including professional designs and Elementor-based websites."
    },

    {
        keywords: ["ecommerce", "e-commerce", "online store", "shopify", "woocommerce"],
        answer: "We can help you build an online store with e-commerce functionality, product pages and shopping features."
    },

    {
        keywords: ["responsive", "mobile friendly", "mobile responsive"],
        answer: "Yes! We focus on responsive website designs that work across mobile phones, tablets and desktop screens."
    },

    {
        keywords: ["mobile app", "android app", "ios app", "application"],
        answer: "We provide mobile application development for Android and iOS. Tell us about your app idea and requirements."
    },

    {
        keywords: ["ai automation", "automation", "business automation"],
        answer: "We help businesses automate repetitive tasks and workflows using AI-powered solutions."
    },

    {
        keywords: ["ai chatbot", "chatbot", "customer support bot"],
        answer: "We can develop chatbot solutions to help businesses handle customer questions and improve customer support."
    },

    {
        keywords: ["ai calling", "voice automation", "ai voice"],
        answer: "We offer AI-powered automation solutions for business communication. Contact our team to discuss your requirements."
    },

    {
        keywords: ["ai integration", "api integration", "openai", "chatgpt integration"],
        answer: "We integrate AI APIs and tools into websites and business systems to add intelligent features and improve workflows."
    },

    {
        keywords: ["digital marketing", "online marketing", "marketing"],
        answer: "Our digital marketing services help businesses build their online presence through social media marketing, advertising and content strategies."
    },

    {
        keywords: ["facebook ads", "instagram ads", "paid ads", "meta ads"],
        answer: "We provide Facebook and Instagram advertising services to help businesses reach their target audience."
    },

    {
        keywords: ["social media", "social media management", "instagram management"],
        answer: "We help businesses manage their social media presence through content planning, creative posts and account management."
    },

    {
        keywords: ["seo", "search engine optimization", "google ranking"],
        answer: "Our SEO services include keyword research, on-page SEO, technical SEO, off-page SEO and website optimization."
    },

    {
        keywords: ["keyword research", "keywords"],
        answer: "Keyword research helps identify the search terms your potential customers use. We use it to plan effective SEO strategies."
    },

    {
        keywords: ["branding", "brand identity", "logo design", "logo"],
        answer: "We provide branding and graphic design services, including logo design, brand identity, social media graphics and marketing materials."
    },

    {
        keywords: ["graphic design", "banner", "social media design"],
        answer: "We create professional graphic designs for brands, including banners, social media posts and marketing materials."
    },

    {
        keywords: ["price", "pricing", "cost", "charges", "budget"],
        answer: "Our project pricing depends on the service and your specific requirements. Tell us about your project so our team can discuss a suitable quotation."
    },

    {
        keywords: ["free", "discount", "cheap"],
        answer: "Pricing depends on project requirements. Please contact our team to discuss your budget and available options."
    },

    {
        keywords: ["how do you work", "process", "working process"],
        answer: "Our process generally includes understanding your requirements, planning, design, development, testing and final delivery."
    },

    {
        keywords: ["how long", "delivery time", "deadline", "time required"],
        answer: "Project timelines depend on the size and complexity of the work. Our team can provide an estimated timeline after reviewing your requirements."
    },

    {
        keywords: ["revision", "changes", "modifications"],
        answer: "Project revisions and changes can be discussed with our team according to the project scope and agreed requirements."
    },

    {
        keywords: ["contact", "email", "phone", "whatsapp", "talk to team"],
        answer: "You can contact Mavix Solutions at infomavixsolution@gmail.com or WhatsApp us at +92 311 9765839."
    },

    {
        keywords: ["whatsapp number", "whatsapp link"],
        answer: "You can message our team directly on WhatsApp: https://wa.me/923119765839"
    },

    {
        keywords: ["thank", "thanks", "thank you"],
        answer: "You're welcome! Thank you for considering Mavix Solutions. We're happy to help!"
    },

    {
        keywords: ["bye", "goodbye", "see you"],
        answer: "Thank you for visiting Mavix Solutions. Have a great day!"
    }

];


// HTML Elements

const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const closeChat = document.getElementById("closeChat");
const quickButtons = document.querySelectorAll(".quick-btn");


// Default Reply

const defaultReply = "Thank you for your message! Could you please explain your question a little more, or contact our team at infomavixsolution@gmail.com.";


// Add Message Function

function addMessage(message, sender) {

    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message", `message--${sender}`);

    const contentDiv = document.createElement("div");

    contentDiv.classList.add("message__content");

    contentDiv.textContent = message;

    messageDiv.appendChild(contentDiv);

    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;

}


// Generate Reply Function

function keywordMatches(userMessage, keyword) {

    // Short keywords (like "hi", "seo", "ai") must match as whole words only
    if (keyword.length <= 3) {
        const pattern = new RegExp("(^|[^a-z0-9])" + keyword + "([^a-z0-9]|$)");
        return pattern.test(userMessage);
    }

    return userMessage.includes(keyword);

}

function generateReply(message) {

    const userMessage = message.toLowerCase().trim();

    const matchedData = chatbotData.find(item =>
        item.keywords.some(keyword => keywordMatches(userMessage, keyword))
    );

    const reply = matchedData ? matchedData.answer : defaultReply;

    addMessage(reply, "bot");

}


// Send Message Function

function sendMessage(message) {

    message = message.trim();

    if (message === "") return;

    addMessage(message, "user");

    chatInput.value = "";

    generateReply(message);

}


// Form Submit Event

chatForm.addEventListener("submit", function(event) {

    event.preventDefault();

    sendMessage(chatInput.value);

});


// Quick Questions

quickButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        sendMessage(button.textContent);

    });

});


// Close Chat Button

closeChat.addEventListener("click", function() {

    if (window.parent !== window) {

        window.parent.postMessage("mavix-chat-close", window.location.origin);

    }

});

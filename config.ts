
// Application Configuration

export const APP_CONFIG = {
  name: "Paqtebi",
  description: "ობიექტური და ოპერატიული ინფორმაცია მსოფლიოს ნებისმიერი წერტილიდან.",
  currency: {
    usd: 2.7150,
    eur: 2.9430
  }
};

export const API_ENDPOINTS = {
  weather: 'https://api.open-meteo.com/v1/forecast?latitude=41.6941&longitude=44.8337&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto'
};

// Navigation Structure used by both Header (App.tsx) and Admin Panel (AdminDashboard.tsx)
export const NAV_ITEMS = [
  { title: "სიახლენი", links: ["პოლიტიკა", "ეკონომიკა", "საზოგადოება", "მსოფლიო"] },
  { title: "LAZARE-ITV", links: ["გადაცემები", "პირდაპირი ეთერი", "არქივი"] },
  { title: "პუბლიკაციები", links: ["ბლოგი", "სტატიები", "მოსაზრებები", "ინტერვიუ"] },
  { title: "ფოტო/ვიდეო", links: ["ფოტოგალერეა", "ვიდეორეპორტაჟი", "ტექნოლოგიები"] },
  { title: "ოკუპაცია/დევნილები", links: ["აფხაზეთი", "სამაჩაბლო", "დევნილთა უფლებები"] },
  { title: "კონტაქტი", links: ["ჩვენს შესახებ", "რეკლამა", "დაგვიკავშირდით"] },
];

// Helper to transform NAV_ITEMS into a Record<string, string[]> for Admin dropdowns
export const CATEGORY_GROUPS: Record<string, string[]> = {};
NAV_ITEMS.forEach(item => {
  CATEGORY_GROUPS[item.title] = item.links;
});
// Add extra categories that might not be in main nav but are used for filtering
CATEGORY_GROUPS["სხვა"] = ["კულტურა", "სპორტი"];

// Categories for the Main Feed Filter
export const FEED_CATEGORIES = ['ყველა', 'პოლიტიკა', 'ეკონომიკა', 'საზოგადოება', 'მსოფლიო', 'ტექნოლოგიები', 'კულტურა', 'სპორტი', 'ინტერვიუ'];

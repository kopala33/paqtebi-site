import { GoogleGenAI, Type } from "@google/genai";
import { Article } from "../types";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY; // Vite environment variable
const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export const fetchNewsArticles = async (): Promise<Article[]> => {
  if (!apiKey) {
    console.warn("API Key not found, returning mock data for UI testing if necessary.");
    return [];
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate 8 realistic, diverse, and interesting international news articles in the Georgian language. Topics should include technology, science, world politics, and culture. The content should be substantial (at least 3 paragraphs).",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            articles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  content: { type: Type.STRING },
                  author: { type: Type.STRING },
                  category: { type: Type.STRING },
                  date: { type: Type.STRING },
                },
                required: ["id", "title", "summary", "content", "author", "category", "date"]
              }
            }
          }
        }
      }
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      // Add image URLs deterministically based on ID so they don't change on re-renders unless ID changes
      return parsed.articles.map((article: any, index: number) => ({
        ...article,
        imageUrl: `https://picsum.photos/seed/${article.id}/800/600`
      }));
    }
    return [];
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
};


export const fetchAiFocusedNews = async (): Promise<Article[]> => {
  if (!apiKey) {
    console.warn("API Key not found, returning mock AI news for UI testing.");
    return [
      {
        id: "ai-mock-1",
        title: "GPT-5-ის გამოსვლის თარიღი ცნობილია - რას უნდა ველოდოთ ახალი მოდელისგან",
        summary: "OpenAI-მ ოფიციალურად დაადასტურა ახალი თაობის ენობრივი მოდელის რელიზის დეტალები.",
        content: "OpenAI-მ ოფიციალურად დაადასტურა...",
        author: "AI Reporter",
        category: "ტექნოლოგიები",
        date: new Date().toLocaleDateString("ka-GE"),
        imageUrl: "https://picsum.photos/seed/ai_mock_1/400/300"
      } as Article,
      {
        id: "ai-mock-2",
        title: "ხელოვნური ინტელექტი მედიცინაში: ახალი ალგორითმი დაავადებებს 99% სიზუსტით ადგენს",
        summary: "მკვლევარების ახალი მიღწევა ჯანდაცვის სექტორში ნამდვილ რევოლუციას ახდენს.",
        content: "მკვლევარების ახალი მიღწევა...",
        author: "AI Health",
        category: "მეცნიერება",
        date: new Date().toLocaleDateString("ka-GE"),
        imageUrl: "https://picsum.photos/seed/ai_mock_2/400/300"
      } as Article,
      {
        id: "ai-mock-3",
        title: "Midjourney v6 - ვიზუალური გენერაციის ახალი ერა დაიწყო",
        summary: "ფოტო-რეალისტური სურათების გენერაცია ახლა უკვე შეუძლებელს ხდის ნამდვილისა და AI-ის გარჩევას.",
        content: "ფოტო-რეალისტური სურათების...",
        author: "AI Tech",
        category: "დიზაინი",
        date: new Date().toLocaleDateString("ka-GE"),
        imageUrl: "https://picsum.photos/seed/ai_mock_3/400/300"
      } as Article
    ];
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate 3 realistic news articles about the latest breakthroughs and trending topics in Artificial Intelligence (AI). Output in the Georgian language. For each article, provide a catchy 'title', a short 'summary', and a fully detailed, substantial 'content' (at least 3-4 paragraphs) that reads like a real tech journalism piece. Make it very interesting to read.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            articles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  content: { type: Type.STRING },
                  author: { type: Type.STRING },
                  category: { type: Type.STRING },
                  date: { type: Type.STRING },
                },
                required: ["id", "title", "summary", "content", "author", "category", "date"]
              }
            }
          }
        }
      }
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      return parsed.articles.map((article: any) => ({
        ...article,
        imageUrl: `https://picsum.photos/seed/ai_${article.id}/400/300`
      }));
    }
    return getMockAiNews();
  } catch (error) {
    console.error("Error fetching AI news, falling back to mock data:", error);
    return getMockAiNews();
  }
};

const getMockAiNews = (): Article[] => [
  {
    id: "ai-mock-1",
    title: "GPT-5-ის გამოსვლის თარიღი ცნობილია - რას უნდა ველოდოთ ახალი მოდელისგან",
    summary: "OpenAI-მ ოფიციალურად დაადასტურა ახალი თაობის ენობრივი მოდელის რელიზის დეტალები.",
    content: "<p>OpenAI-მ ოფიციალურად დაადასტურა ახალი თაობის ენობრივი მოდელის, GPT-5-ის რელიზის დეტალები. ტექნოლოგიურ სამყაროში ამ სიახლეს დიდი ხანია ელოდნენ, რადგან წინა ვერსიამ, GPT-4-მა, სრულიად შეცვალა ხელოვნური ინტელექტის აღქმა.</p><p>ახალი მოდელი გაცილებით უფრო ჭკვიანი იქნება. დეველოპერების თქმით, მას შეეძლება რთული ლოგიკური ამოცანების გადაჭრა და ადამიანურ ენაზე კიდევ უფრო ბუნებრივი კომუნიკაცია. გარდა ამისა, GPT-5-ს ექნება გაუმჯობესებული მეხსიერება და შეძლებს დიდი მოცულობის ინფორმაციის დამუშავებას ერთდროულად.</p><p>ექსპერტები ვარაუდობენ, რომ ახალი მოდელი მნიშვნელოვან გავლენას მოახდენს ისეთ სფეროებზე, როგორიცაა პროგრამირება, მედიცინა და განათლება. უკვე დაწყებულია ტესტირების დახურული ფაზა, რომელშიც მსხვილი ტექნოლოგიური კომპანიები იღებენ მონაწილეობას.</p>",
    author: "AI Reporter",
    category: "ტექნოლოგიები",
    date: new Date().toLocaleDateString("ka-GE"),
    imageUrl: "https://picsum.photos/seed/ai_mock_1/800/600"
  } as Article,
  {
    id: "ai-mock-2",
    title: "ხელოვნური ინტელექტი მედიცინაში: ახალი ალგორითმი დაავადებებს 99% სიზუსტით ადგენს",
    summary: "მკვლევარების ახალი მიღწევა ჯანდაცვის სექტორში ნამდვილ რევოლუციას ახდენს.",
    content: "<p>მკვლევარების ახალი მიღწევა ჯანდაცვის სექტორში ნამდვილ რევოლუციას ახდენს. შეიქმნა ახალი ხელოვნური ინტელექტის ალგორითმი, რომელსაც შეუძლია დაავადებების ადრეულ სტადიაზე ამოცნობა 99%-იანი სიზუსტით.</p><p>სისტემა აანალიზებს პაციენტის სამედიცინო ისტორიას, გენეტიკურ მონაცემებსა და მიმდინარე ანალიზების პასუხებს. ის განსაკუთრებით ეფექტური აღმოჩნდა ონკოლოგიური დაავადებების დიაგნოსტირებაში, სადაც დროული რეაგირება სასიცოცხლოდ მნიშვნელოვანია.</p><p>კლინიკური ტესტირების პირველმა ეტაპმა აჩვენა, რომ AI მოდელი ექიმებზე უფრო სწრაფად და ზუსტად პოულობს ფარულ სიმპტომებს. უახლოეს მომავალში იგეგმება ამ ტექნოლოგიის დანერგვა მსოფლიოს წამყვან კლინიკებში, რაც საგრძნობლად შეამცირებს სამედიცინო შეცდომების ალბათობას.</p>",
    author: "AI Health",
    category: "მეცნიერება",
    date: new Date().toLocaleDateString("ka-GE"),
    imageUrl: "https://picsum.photos/seed/ai_mock_2/800/600"
  } as Article,
  {
    id: "ai-mock-3",
    title: "Midjourney v6 - ვიზუალური გენერაციის ახალი ერა დაიწყო",
    summary: "ფოტო-რეალისტური სურათების გენერაცია ახლა უკვე შეუძლებელს ხდის ნამდვილისა და AI-ის გარჩევას.",
    content: "<p>ფოტო-რეალისტური სურათების გენერაცია ახლა უკვე შეუძლებელს ხდის ნამდვილისა და AI-ის გარჩევას. Midjourney-მ ოფიციალურად გამოუშვა თავისი მე-6 ვერსია, რომელმაც ციფრული ხელოვნების სამყაროში ახალი სტანდარტები დაამკვიდრა.</p><p>ახალი ვერსიის მთავარი უპირატესობა ტექსტის უკეთ გაგება და წვრილმანი დეტალების უზუსტესი გენერაციაა. მომხმარებლებს აღარ უწევთ გრძელი და რთული აღწერილობების (პრომპტების) წერა – მოდელი მარტივ ინსტრუქციებსაც კი იდეალურად იგებს და ასრულებს.</p><p>ფოტოგრაფები და დიზაინერები აღნიშნავენ, რომ Midjourney v6-ის მიერ შექმნილი კადრები შეიცავს რეალისტურ განათებას, ჩრდილებსა და ტექსტურებს. ეს კიდევ ერთხელ სვამს კითხვას ციფრული კონტენტის ნამდვილობისა და საავტორო უფლებების შესახებ მომავალში.</p>",
    author: "AI Tech",
    category: "დიზაინი",
    date: new Date().toLocaleDateString("ka-GE"),
    imageUrl: "https://picsum.photos/seed/ai_mock_3/800/600"
  } as Article
];

export const summarizeArticle = async (text: string): Promise<string | null> => {
  if (!apiKey) {
    console.warn("API Key not found for summarization");
    return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Please summarize the following article into 3-5 concise bullet points in the Georgian language. Focus on the most important facts and takeaways.\n\nArticle Content:\n${text}`,
    });

    if (response.text) {
      return response.text;
    }
    return null;
  } catch (error) {
    console.error("Error summarizing article:", error);
    return null;
  }
};

const { GoogleGenerativeAI } = require("@google/generative-ai");

/**
 * Kobi CRM AI Hizmet Servisi (Gemini Engine)
 * 
 * @description Uygulamanın "Düşünen Beyni"dir. Google Gemini Pro modelini kullanarak 
 * veritabanındaki ham verileri stratejik raporlara, risk analizlerine 
 * ve müşteri iletişim taslaklarına dönüştürür.
 */
class AIService {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        if (this.apiKey) {
            this.genAI = new GoogleGenerativeAI(this.apiKey);
            this.model = this.genAI.getGenerativeModel({ model: "gemini-pro" });
        } else {
            console.warn("GEMINI_API_KEY bulunamadı! AI özellikleri devre dışı.");
        }
    }

    async generateContent(prompt) {
        if (!this.apiKey || !this.model) {
            throw new Error("AI servisi yapılandırılmamış (API Key eksik).");
        }

        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error("AI Generation Error:", error);
            throw new Error("AI yanıt oluştururken bir hata oluştu: " + error.message);
        }
    }

    /**
     * Satış Hunisi (Funnel) Analizi Üretir.
     * 
     * @description Satış adaylarının aşamalar arasındaki dağılımını analiz eder. 
     * @strategy "Analyze & Act": AI'dan sadece analiz değil, somut aksiyon planı 
     * (action_plan) istenerek verinin karar alma mekanizmasına dönüşmesi sağlanır.
     * @returns {Promise<Object>} Analiz özeti, risk seviyesi ve tavsiyeler içeren JSON.
     */
    async analyzeFunnel(funnelData) {
        const prompt = `
            Sen kıdemli bir CRM Stratejisti ve İş Geliştirme Danışmanısın. 
            Sana bir şirketin mevcut satış hunisi (funnel) ve genel istatistikleri sunulmuştur.
            
            VERİ SETİ:
            ${JSON.stringify(funnelData, null, 2)}
            
            GÖREVİN:
            Bu verileri bir veri bilimci titizliği ve bir genel müdür vizyonuyla analiz et.
            
            ÖZELLİKLE ŞUNLARA ODAKLAN:
            1. **Dönüşüm Verimliliği**: Aşamalar arasındaki 'leakage' (sızma/kayıp) noktalarını belirle.
            2. **Hacim Analizi**: Mevcut kapasite ile hedeflere ulaşılabilir mi?
            3. **Darboğazlar**: Potansiyelden teklife geçişte bir tıkanıklık var mı?
            4. **Finansal Projeksiyon**: Hunideki adayların beklenen getirisi ve riskleri.
            5. **Stratejik Tavsiye**: Eğer veriler çok azsa (başlangıç aşaması), kullanıcıya veri toplama stratejisi öner.
            
            İSTENEN ÇIKTI (Sadece JSON döndür, açıklama ekleme):
            {
                "summary": "Mevcut durumun 2-3 cümlelik keskin ve profesyonel özeti.",
                "risk_level": "Düşük / Orta / Yüksek / Kritik",
                "bottlenecks": [
                    { "stage": "Aşama", "reason": "Tespit edilen engel", "impact": "İş üzerindeki etkisi" }
                ],
                "recommendations": [
                    { "title": "Kısa Başlık", "description": "Detaylı, uygulanabilir ve etkileyici eylem planı." }
                ],
                "action_plan": "Önümüzdeki 24 saat içinde yapılması gereken en kritik 1 hamle."
            }
            
            NOT: Yanıtın sadece geçerli bir JSON objesi olmalı. Markdown kod blokları kullanma.
        `;

        try {
            const text = await this.generateContent(prompt);

            // Robust JSON Extraction
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                console.error("AI Response does not contain valid JSON:", text);
                throw new Error("AI geçerli bir JSON yanıtı üretmedi.");
            }

            const parsed = JSON.parse(jsonMatch[0]);
            return parsed;
        } catch (error) {
            console.error("AI Analysis Integration Error:", error);
            return {
                summary: "Şu an analiz motorumuz verilerinizi yorumlarken bir tıkanıklık yaşıyor.",
                risk_level: "Veri Bekleniyor",
                bottlenecks: [{ stage: "Analiz", reason: "API yanıtı beklenen formatta değil.", impact: "Stratejik rapor oluşturulamadı." }],
                recommendations: [{ title: "Tekrar Dene", description: "Lütfen birkaç saniye sonra tekrar deneyin veya AI anahtarınızı kontrol edin." }],
                action_plan: "Sistem yöneticisine API durumunu sormak."
            };
        }
    }

    /**
     * Haftalık Operasyonel Risk Raporu Oluşturur.
     * 
     * @description Yaklaşan 7 günün finansal ve görev takvimini analiz eder.
     * @logic Puanlama Sistemi: AI, verilerin yoğunluğuna ve kritiklik derecesine göre 
     * 0-100 arası bir `risk_score` üretir. Bu puan Dashboard UI'daki renkleri tetikler.
     */
    async generateRiskReport(context) {
        const prompt = `
            Sen kıdemli bir CRM ve Operasyonel Risk Analistisin. 
            Sana şirketin önümüzdeki 7 günlük kritik tarihleri (fatura vadeleri, görev teslimleri) sunulmuştur.
            
            VERİ SETİ:
            ${JSON.stringify(context, null, 2)}
            
            GÖREVİN:
            Bu verileri analiz ederek şirketin nakit akışı ve proje operasyonları için bir 'Haftalık Risk Raporu' hazırla.
            
            ANALİZ KRİTERLERİ:
            1. **Nakit Akışı Riski**: Yaklaşan ve ödenmemiş faturaların toplam değeri ve tahsilat zorluğu.
            2. **Operasyonel Tıkanıklık**: Aynı güne yığılan veya geciken görevlerin proje sağlığına etkisi.
            3. **Öncelikli Eylem**: En acil müdahale edilmesi gereken kalem nedir?
            
            İSTENEN ÇIKTI (Sadece JSON döndür):
            {
                "summary": "Önümüzdeki haftanın genel risk özeti (2 cümle).",
                "risk_score": "0-100 arası sayısal risk puanı",
                "critical_deadlines": [
                    { "type": "FATURA/GÖREV", "name": "Kalem Adı", "severity": "KRİTİK/YÜKSEK/ORTA", "reason": "Neden riskli?" }
                ],
                "financial_impact": "Potansiyel alacak kaybı veya gecikme maliyeti tahmini.",
                "action_items": [
                    { "target": "Kalem/Müşteri", "action": "Ne yapılmalı?" }
                ],
                "strategy_tip": "Operasyonel verimliliği artıracak 1 stratejik tavsiye."
            }
            
            NOT: Sadece geçerli JSON döndür, açıklama ekleme. Sektörel bilgi ve profesyonel dil kullan.
        `;

        try {
            const text = await this.generateContent(prompt);
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            const parsed = JSON.parse(jsonMatch[0]);
            return parsed;
        } catch (error) {
            console.error("AI Risk Report Error:", error);
            return {
                summary: "Şu an risk analizi yapılamıyor, lütfen verileri manuel kontrol ediniz.",
                risk_score: 0,
                critical_deadlines: [],
                action_items: [{ target: "Genel", action: "Veri tutarlılığını kontrol et." }]
            };
        }
    }

    // Uykulu Müşteri Mesajı
    async suggestReengagement(customerName, lastInteractionDate, sector) {
        const prompt = `
            Sen kıdemli bir CRM ve Müşteri İlişkileri uzmanısın. 
            Müşteri: ${customerName}
            Son İletişim: ${lastInteractionDate}
            Sektör: ${sector || 'Genel'}
            
            Bu müşteriyle uzun süredir etkileşim kurulmadı (uykulu müşteri). Onu tekrar aktif hale getirmek için ÜST DÜZEY, profesyonel ama samimi bir mesaj taslağı hazırla.
            
            STRATEJİ:
            - "Sizi özledik" gibi klişelerden KAÇIN.
            - Sektörel bir gelişmeden veya müşterinin işine değer katacak bir yardımdan bahset.
            - Fırsat maliyetine veya yeni nesil çözümlere vurgu yap.
            - Mesaj sonunda düşük bariyerli bir "Call to Action" (aksiyon çağrısı) ekle (Örn: "Kısa bir görüş alışverişi yapalım mı?").
            
            FORMAT:
            Sadece mesaj metnini döndür. E-posta veya WhatsApp için uygun, akıcı bir dil kullan.
        `;
        return await this.generateContent(prompt);
    }
}

module.exports = new AIService();

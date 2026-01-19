const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Ek şablonlar yükleniyor...');

    const additionalTemplates = [
        {
            name: 'Girişimcilik Projesi',
            description: 'KOSGEB Geleneksel ve İleri Girişimcilik Programları.',
            steps: [
                'İş Fikrinin Doğrulanması',
                'NACE Kodu Kontrolü ve Eğitimlerin Tamamlanması',
                'Şirket Kuruluş İşlemleri',
                'KOSGEB Veritabanı Kaydı',
                'İş Planı Hazırlama',
                'Kurul Sunumu',
                'Taahhütname Onayı',
                'Satınalma ve Ödeme Talepleri'
            ]
        },
        {
            name: 'TÜBİTAK Projeleri',
            description: 'TÜBİTAK 1501 ve 1507 Ar-Ge Destek Programları.',
            steps: [
                'Ar-Ge Niteliğinin Belirlenmesi',
                'Literatür Taraması',
                'İş Paketlerinin Oluşturulması',
                'Adam/Ay ve Bütçe Planlaması',
                'PRODIS Sistemi Başvurusu',
                'Hakem Değerlendirme Süreci',
                'Sözleşme ve Başlangıç',
                'Dönem Raporları (AGY300)',
                'Mali Raporlama (AGY500)'
            ]
        },
        {
            name: 'FRIT Projesi',
            description: 'FRIT Fonu Kapsamındaki İstihdam ve Destek Projeleri.',
            steps: [
                'Proje Çağrısı Analizi',
                'Ortaklık Yapısının Kurulması',
                'Mantıksal Çerçeve Matrisinin Hazırlanması',
                'Bütçe ve Faaliyet Planı',
                'Başvuru Dosyası Sunumu',
                'Değerlendirme ve Müzakere',
                'Hibe Sözleşmesi',
                'Uygulama ve İzleme'
            ]
        },
        {
            name: 'Yeşil Dönüşüm Projesi',
            description: 'Sürdürülebilirlik ve Enerji Verimliliği Projeleri.',
            steps: [
                'Mevcut Durum ve Enerji Etüdü',
                'Karbon Ayak İzi Hesaplaması',
                'Dönüşüm Yol Haritası',
                'Yatırım Planlaması',
                'Finansman ve Hibe Kaynakları Araştırması',
                'Proje Uygulama',
                'Verimlilik Ölçümü ve Raporlama'
            ]
        },
        {
            name: 'Dijital Reklam Hizmeti',
            description: 'Google Ads, Meta ve Sosyal Medya Reklam Yönetimi.',
            steps: [
                'Hedef Kitle ve Pazar Analizi',
                'Reklam Stratejisi Belirleme',
                'Görsel ve Metin İçeriklerin Hazırlanması',
                'Kampanya Kurulumu (Google/Meta)',
                'A/B Testleri',
                'Haftalık Performans Optimizasyonu',
                'Aylık Performans Raporu'
            ]
        },
        {
            name: 'Dijital Reklam Analizi',
            description: 'Mevcut reklam hesaplarının denetimi ve optimizasyon önerileri.',
            steps: [
                'Reklam Hesaplarına Erişim',
                'Geçmiş Veri Analizi',
                'Dönüşüm Kurulum Kontrolü',
                'Maliyet/Performans Analizi (ROAS)',
                'Hata ve Eksiklerin Tespiti',
                'Analiz Raporu Sunumu'
            ]
        },
        {
            name: 'SEO Analizi Hizmeti',
            description: 'Web sitesi teknik ve içeriksel SEO denetimi.',
            steps: [
                'Site Tarama (Crawl Testi)',
                'Teknik SEO Kontrolü (Hız, Mobil Uyum, SSL)',
                'Anahtar Kelime Sıralama Analizi',
                'Backlink Profili İncelemesi',
                'Rakip Analizi',
                'SEO Hata Raporu Hazırlama',
                'Çözüm Önerileri Sunumu'
            ]
        },
        {
            name: 'SEO Planlama Hizmeti',
            description: 'Uzun vadeli SEO stratejisi ve içerik planlaması.',
            steps: [
                'Sektör ve Anahtar Kelime Araştırması',
                'Site Mimarisi Planlaması',
                'İçerik Takvimi Oluşturma (Blog/Sayfa)',
                'On-Page Optimizasyon Planı',
                'Off-Page (Backlink) Stratejisi',
                'Aylık Hedeflerin Belirlenmesi',
                'İzleme Araçları Kurulumu (GSC, Analytics)'
            ]
        }
    ];

    for (const template of additionalTemplates) {
        const createdTemplate = await prisma.projectTemplate.create({
            data: {
                name: template.name,
                description: template.description,
                steps: {
                    create: template.steps.map((step, index) => ({
                        title: step,
                        order: index + 1
                    }))
                }
            }
        });
        console.log(`✅ Şablon eklendi: ${createdTemplate.name}`);
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

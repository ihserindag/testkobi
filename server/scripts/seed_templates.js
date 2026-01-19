const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Şablonlar yükleniyor...');

    const templates = [
        {
            name: 'Hibe ve Teşvik Danışmanlığı',
            description: 'KOSGEB, TÜBİTAK ve Kalkınma Ajansı projeleri için standart süreç.',
            steps: [
                'Firma Ön Analizi ve Uygunluk Kontrolü',
                'Proje Konusunun Belirlenmesi',
                'Teknik ve Mali Dosyanın Hazırlanması',
                'Başvuru Sistemine Giriş',
                'Kurul Değerlendirme Süreci',
                'Sözleşme İmzalama',
                'Proje Yürütme ve Satınalma',
                'Dönemsel Raporlama',
                'Proje Kapanışı'
            ]
        },
        {
            name: 'Yönetim Danışmanlığı',
            description: 'Kurumsal yapılandırma ve stratejik yönetim süreci.',
            steps: [
                'Mevcut Durum Analizi (Check-up)',
                'Strateji Çalıştayı',
                'Organizasyon Şeması Revizyonu',
                'Süreç Haritalarının Çıkarılması',
                'KPI ve Performans Yönetimi Kurulumu',
                'İç Denetim Sistemi Oluşturma',
                'Yönetim Raporlama Standartları',
                'Kapanış Sunumu'
            ]
        },
        {
            name: 'Mentorluk Programı',
            description: 'Girişimci ve yöneticiler için birebir gelişim süreci.',
            steps: [
                'İhtiyaç Analizi ve Beklenti Anketi',
                'Mentor-Mentee Eşleşmesi',
                'Yol Haritası ve Hedef Belirleme',
                'Aylık Gelişim Görüşmeleri (1. Ay)',
                'Aylık Gelişim Görüşmeleri (2. Ay)',
                'Ara Dönem Değerlendirme',
                'Aylık Gelişim Görüşmeleri (3. Ay)',
                'Program Sonu Değerlendirme ve Sertifika'
            ]
        },
        {
            name: 'Marka Tescil Süreci',
            description: 'TPE nezdinde marka koruma işlemleri.',
            steps: [
                'Marka Benzerlik Araştırması',
                'Nice Sınıflarının Belirlenmesi',
                'Başvuru Dosyası Hazırlama',
                'TPE Başvurusu ve Harç Ödemesi',
                'Şekli İnceleme Süreci Takibi',
                'Yayın ve İtiraz Süreci Takibi',
                'Tescil Kararı ve Belge Düzenleme Ücreti',
                'Marka Tescil Belgesi Teslimi'
            ]
        },
        {
            name: 'Turquality Hazırlık',
            description: 'Turquality ve Marka Destek Programı hazırlık süreci.',
            steps: [
                'Ön İnceleme Çalışması',
                'Stratejik İş Planı Hazırlama',
                'Bütçe Planlaması',
                'Kurumsal Kimlik ve Marka Yönetimi',
                'Tedarik Zinciri Yönetimi İyileştirme',
                'Bilişim Sistemleri Altyapı Kontrolü',
                'Başvuru Yapılması',
                'Denetim Hazırlığı'
            ]
        }
    ];

    for (const template of templates) {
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

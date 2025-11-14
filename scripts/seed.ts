import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Начало заполнения базы данных...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password: hashedPassword,
    },
  });

  console.log('✅ Администратор создан:', admin.username);

  // Create sample survey
  const survey = await prisma.survey.create({
    data: {
      title: 'Опрос о работе с нейросетями',
      description: 'Помогите нам понять, как вы используете AI в повседневной жизни',
      articleUrl: 'https://example.com/article',
      isActive: true,
      questions: {
        create: [
          {
            text: 'Как часто вы используете нейросети?',
            type: 'radio',
            options: JSON.stringify(['Каждый день', 'Несколько раз в неделю', 'Редко', 'Никогда']),
            required: true,
            order: 0,
          },
          {
            text: 'Какие задачи вы решаете с помощью AI?',
            type: 'checkbox',
            options: JSON.stringify(['Написание текстов', 'Генерация изображений', 'Программирование', 'Аналитика данных', 'Другое']),
            required: true,
            order: 1,
          },
          {
            text: 'Какую нейросеть вы используете чаще всего?',
            type: 'text',
            options: null,
            required: true,
            order: 2,
          },
          {
            text: 'Расскажите о своем опыте работы с AI',
            type: 'textarea',
            options: null,
            required: false,
            order: 3,
          },
        ],
      },
    },
    include: {
      questions: true,
    },
  });

  console.log('✅ Пример опроса создан:', survey.title);
  console.log('✅ База данных заполнена!');
}

main()
  .catch((e) => {
    console.error('❌ Ошибка:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

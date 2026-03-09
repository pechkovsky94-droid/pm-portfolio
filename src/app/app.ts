import { Component, OnInit, signal, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TagSphereComponent } from './tag-sphere.component';

interface Project {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  type: 'pm' | 'code' | 'hybrid';
  emoji: string;
  highlight?: string;
  link?: string;
}

interface Fact {
  emoji: string;
  title: string;
  text: string;
  color: string;
}

interface Cert {
  name: string;
  org: string;
  color: string;
}

@Component({
  selector: 'app-root',
  imports: [TagSphereComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private platformId = inject(PLATFORM_ID);

  typedText = signal('');
  showCursor = signal(true);
  activeSection = signal('hero');
  mobileMenuOpen = signal(false);

  readonly roles = ['Product Manager', 'Vibe Coder', 'Discovery Addict', 'PM & Builder'];
  private roleIndex = 0;
  private charIndex = 0;
  private isDeleting = false;

  readonly facts: Fact[] = [
    {
      emoji: '🧊',
      title: 'Сибирский характер',
      text: 'Родилась и выросла в Новосибирске. Убеждена: лучшие идеи рождаются при -30°C и горячем чае. Холод дисциплинирует мышление.',
      color: 'var(--accent-cyan)'
    },
    {
      emoji: '🎲',
      title: 'Гипотезы везде',
      text: 'Вижу A/B тест в каждой жизненной ситуации. Однажды тестировала два способа заваривать кофе. Победил контрол — классика.',
      color: 'var(--accent-yellow)'
    },
    {
      emoji: '🚂',
      title: 'Discovery на рельсах',
      text: 'Лучшее интервью провела в купе поезда Сочи – Краснодар. Пользователь говорил 7 часов. Диктофон разрядился. Всё записала в блокнот.',
      color: 'var(--accent-purple)'
    },
    {
      emoji: '📝',
      title: 'Коллекционер user stories',
      text: 'Собираю странные требования. Фаворит: «Как пользователь, я хочу чтобы кнопка была красной, потому что так лучше». Без комментариев.',
      color: 'var(--accent-pink)'
    }
  ];

  readonly projects: Project[] = [
    {
      id: 1,
      emoji: '⚖️',
      title: 'ВПРАВЕ.РФ — Минюст РФ',
      subtitle: 'PM Lead · Продуктовый архитектор · B2G',
      description: 'Государственная платформа бесплатной юридической помощи. Спроектировала архитектуру и backend low-code системы федерального уровня. Внедрила в опытную эксплуатацию в 89 регионах РФ. Успешно сдала контракт по 792 пунктам ПМИ.',
      tags: ['B2G', 'SaaS', 'Low-code', 'Федеральный уровень', 'Stakeholder mgmt'],
      type: 'pm',
      highlight: '89 регионов'
    },
    {
      id: 2,
      emoji: '🔷',
      title: 'ВК',
      subtitle: 'Product Manager · B2C',
      description: 'Продукт с DAU 1 300 000+. Оптимизировала конверсию в покупку на 60% через SEO-инструменты. Создала BI-дашборд для стейкхолдеров. Разработала и защитила дорожную карту продукта с последующей реализацией.',
      tags: ['ВК', 'Product Manager', 'B2C'],
      type: 'pm'
    },
    {
      id: 3,
      emoji: '🧒',
      title: 'Детские игры · Wink',
      subtitle: 'PM Lead · B2C · Mobile',
      description: '5 детских игр в подписке со средним MAU 100K. Провела глубокое исследование (CJM, интервью, play test, поведенческие паттерны). Построила дерево метрик, провела A/B тесты. Вырастила конверсию в платящих пользователей на 150%.',
      tags: ['B2C', 'Mobile', 'Gaming', 'A/B тесты', 'User Research'],
      type: 'pm'
    },
    {
      id: 4,
      emoji: '💼',
      title: 'CRM для юристов',
      subtitle: 'Product Manager · B2B/B2C · SaaS',
      description: 'Запустила PWA-приложение — аудитория +15%. Увеличила конверсию в подписку на 25% за счёт новых фич. Скорректировала тарифные планы. Повысила CSAT на 20% через регулярный сбор обратной связи.',
      tags: ['B2B', 'B2C', 'PWA', 'SaaS', 'Monetization', 'CSAT'],
      type: 'pm',
      highlight: '+25% конверсия'
    },
    {
      id: 5,
      emoji: '🛠️',
      title: 'Digit Поддержка — Help Desk',
      subtitle: 'Product Owner · B2B/B2G · SaaS',
      description: 'Разработала продукт без ТЗ. MVP за 1.5 месяца, первый релиз в прод через 2.5 месяца. Реализовала систему расчёта SLA по регионам — штрафы снизились с 40% до 5%. Самостоятельно вывела внутренний продукт на рынок: внедрение в 5 регионах с маржинальностью 50%.',
      tags: ['B2G', 'SaaS', 'Help Desk', 'SLA', 'Product Launch'],
      type: 'pm'
    },
    {
      id: 6,
      emoji: '🤖',
      title: 'Платформа апробации ИИ · МинЦифра НСО',
      subtitle: 'PM · AI · B2G · SaaS',
      description: 'Создала платформу «единого окна» для сбора потребностей ведомств НСО во внедрении технологий ИИ. Разработала концепцию и защитила у Министра. Платформу представил Министр НСО на Технопроме 2024. Сократила операционные затраты отдела ИИ на 15%.',
      tags: ['B2G', 'AI', 'SaaS', 'GovTech', 'Технопром 2024'],
      type: 'pm',
      highlight: 'Технопром 2024'
    }
  ];

  readonly certs: Cert[] = [
    { name: 'ICP APO · Agile Product Ownership', org: 'Scrumtrek', color: 'var(--accent-purple)' },
    { name: 'Certified Product Owner', org: 'Scrumtrek', color: 'var(--accent-cyan)' },
    { name: 'Школа владельцев продукта', org: 'Лидеры изменений', color: 'var(--accent-pink)' },
    { name: 'Школа менеджеров продукта', org: 'Лидеры изменений', color: 'var(--accent-green)' },
    { name: 'Product Management Profi', org: 'Product Focus', color: 'var(--accent-yellow)' },
  ];

  readonly techTags = [
    'Figma', 'Notion', 'Jira', 'Miro', 'Amplitude',
    'Angular', 'TypeScript', 'HTML/CSS', 'Git', 'ChatGPT',
    'Mixpanel', 'Hotjar', 'SQL (чуть-чуть)', 'Python (совсем чуть-чуть)'
  ];

  readonly navLinks = [
    { href: '#about', label: 'Обо мне' },
    { href: '#facts', label: 'Факты' },
    { href: '#portfolio', label: 'Портфолио' },
    { href: '#certs', label: 'Сертификаты' },
  ];

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.startTyping();
      this.setupScrollSpy();
    }
  }

  private startTyping() {
    const typeSpeed = 80;
    const deleteSpeed = 40;
    const pauseMs = 2000;

    const tick = () => {
      const current = this.roles[this.roleIndex];

      if (this.isDeleting) {
        this.typedText.set(current.substring(0, this.charIndex - 1));
        this.charIndex--;
        if (this.charIndex === 0) {
          this.isDeleting = false;
          this.roleIndex = (this.roleIndex + 1) % this.roles.length;
          setTimeout(tick, 400);
          return;
        }
        setTimeout(tick, deleteSpeed);
      } else {
        this.typedText.set(current.substring(0, this.charIndex + 1));
        this.charIndex++;
        if (this.charIndex === current.length) {
          this.isDeleting = true;
          setTimeout(tick, pauseMs);
          return;
        }
        setTimeout(tick, typeSpeed);
      }
    };

    setTimeout(tick, 800);
    setInterval(() => this.showCursor.update(v => !v), 530);
  }

  private setupScrollSpy() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.activeSection.set(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    document.querySelectorAll('section[id]').forEach(el => observer.observe(el));
  }

  getProjectTypeLabel(type: Project['type']): string {
    const map = { pm: 'PM Work', code: 'Code', hybrid: 'Hybrid' };
    return map[type];
  }

  getProjectTypeColor(type: Project['type']): string {
    const map = {
      pm: 'var(--accent-purple)',
      code: 'var(--accent-cyan)',
      hybrid: 'var(--accent-pink)'
    };
    return map[type];
  }

  scrollTo(href: string, event: Event) {
    event.preventDefault();
    this.mobileMenuOpen.set(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  toggleMenu() {
    this.mobileMenuOpen.update(v => !v);
  }
}

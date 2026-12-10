/**
 * Configurações gerais do blog "Bate Papo Sem Filtro".
 * Edite este arquivo para alterar o nome do blog, a biografia,
 * os links sociais ou a mensagem de rodapé com facilidade.
 */

export interface SocialLink {
  label: string;
  handle: string;
  href: string;
}

export interface SiteConfig {
  blogName: string;
  tagline: string;
  author: {
    name: string;
    role: string;
    location: string;
    photo: string;
    photoAlt: string;
    bioParagraphs: string[];
    welcomeSignOff: string;
    email: string;
    socials: SocialLink[];
  };
  footer: {
    closingPhrase: string;
    copyright: string;
  };
}

export const SITE_CONFIG: SiteConfig = {
  blogName: 'Bate Papo Sem Filtro',
  tagline: 'Conversas verdadeiras, cotidiano e reflexões direto da Bahia.',
  author: {
    name: 'Alessandra Costa de Oliveira',
    role: 'Mãe e graduanda em Gestão de Turismo',
    location: 'Uruçuca, Bahia · IF Baiano',
    photo: '/assets/aistudio/eu_f5cd66bf.jpeg',
    photoAlt: 'Foto de Alessandra Costa de Oliveira sorrindo ao ar livre',
    bioParagraphs: [
      'Olá, eu sou Alessandra Costa de Oliveira, sou uma mulher negra, mãe de dois filhos e graduanda no Curso de Gestão de Turismo no IF Baiano Campus Uruçuca – Bahia.',
      'Esse blog está sendo criado para conversas, bate-papo e reflexões sobre assuntos do dia a dia, e a proposta é justamente sem filtro, rasgando o verbo como dizem os baianos.',
      'Vamos conversar, falar nossas opiniões sem medo de ser feliz ou criticada, vamos trocar ideias e construir uma comunidade de pessoas resolvidas e felizes.',
    ],
    welcomeSignOff: 'Sejam bem vindos.',
    email: 'contato@batepaposemfiltro.com.br',
    socials: [
      {
        label: 'Instagram',
        handle: '@batepaposemfiltro',
        href: 'https://instagram.com',
      },
      {
        label: 'LinkedIn',
        handle: 'Alessandra Costa de Oliveira',
        href: 'https://linkedin.com',
      },
      {
        label: 'YouTube',
        handle: 'Bate Papo Sem Filtro',
        href: 'https://youtube.com',
      },
    ],
  },
  footer: {
    closingPhrase:
      'Um canto acolhedor para conversar sem máscaras, celebrar nossas conquistas e caminhar com leveza.',
    copyright: '© 2026 Bate Papo Sem Filtro · Alessandra Costa de Oliveira',
  },
};

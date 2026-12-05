import diceGame from './assets/projects/dicegame.jpg'
import ecommerce from './assets/projects/ecommerce.png'
import expense from './assets/projects/expense.jpg'
import shoeCompany from './assets/projects/shoeCompany.jpg'
import transx from './assets/projects/transx.png'

export const socials = {
  github: 'https://github.com/sujalshrestha01',
  linkedin: 'https://www.linkedin.com/in/sujal-shrestha-248631301/',
  instagram: 'https://www.instagram.com/sujal.sht/',
  facebook: 'https://www.facebook.com/sujal.shrestha.790693',
}

export const skills = [
  { group: 'Frontend', items: ['React', 'Redux', 'JavaScript', 'Tailwind CSS'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'MongoDB'] },
  { group: 'Tooling', items: ['Git'] },
]

export const datas = [
  {
    id: 1,
    title: 'transX',
    liveLink: 'https://transx-gamma.vercel.app/',
    githubLink: '',
    info: 'React',
    img: transx,
  },
  {
    id: 2,
    title: 'Expense Tracker',
    liveLink: 'https://sujalshrestha01.github.io/expense-tracker/',
    githubLink: '',
    info: 'React',
    img: expense,
  },
  {
    id: 3,
    title: 'Ecommerce Store',
    liveLink: 'https://ecommerce-nine-tau-68.vercel.app/',
    githubLink: 'https://sujalshrestha01.github.io/Ecommerce-Reactjs/',
    info: 'React',
    img: ecommerce,
  },
  {
    id: 4,
    title: 'Dice Game',
    liveLink: 'https://sujalshrestha01.github.io/dice-game/',
    githubLink: '',
    info: 'React',
    img: diceGame,
  },
  {
    id: 5,
    title: 'Shoe Company',
    liveLink: 'https://sujalshrestha01.github.io/theShoeCompany-tailwind/',
    githubLink: '',
    info: 'React · Tailwind',
    img: shoeCompany,
  },
]

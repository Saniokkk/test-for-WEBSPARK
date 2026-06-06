const POSTS_TOTAL = 64

const startDate = new Date(2016, 1, 17).getTime()
const today = Date.now()

function randomDate() {
  return new Date(startDate + Math.random() * (today - startDate))
}

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

export const posts = Array.from({ length: POSTS_TOTAL }, (_, index) => {
  const id = index + 1
  const date = randomDate()
  const uploadDate = randomDate()
  return {
    id,
    image: `https://picsum.photos/seed/monblan-${id}/200/200`,
    date,
    uploadDate,
    todayLikes: randomInt(20, 200),
    todayComments: randomInt(5, 60),
    likes: randomInt(20, 200),
    comments: randomInt(5, 60),
  }
}).sort((postA, postB) => postB.date - postA.date)

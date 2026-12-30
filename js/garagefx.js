// Lo scoppio di stelline e cuori delle cose nuove
export function fuochino(g, x, y, z, n = 40) { for (let i = 0; i < 3; i++) setTimeout(() => g.fx.burst(x + (Math.random() - .5) * 1.6, y + i * .4, z + (Math.random() - .5) * 1.6, n / 3 | 0, ['#ffd76a', '#ff8fb8', '#ffffff', '#b9a6ff', '#9fe8d0'], 3.6, .24, 1.3, 1.1), i * 170); }

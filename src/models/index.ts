class Index {
  initMsg: string
  constructor() {
    this.initMsg = "Hello World"
  }

  greeting() {
    return Promise.resolve(this.initMsg)
  }
}

export default new Index()
import {app} from './server.ts'
import {env} from '../env.ts'


app.listen(env.PORT, ()=> {
    console.log(`server is running port:${env.PORT}`)
  })


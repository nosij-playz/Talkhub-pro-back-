
const { MongoClient, ServerApiVersion } = require('mongodb');
const uri = "mongodb://astrogangster83_db_user:RhLnMCpFp614R4dS@ac-euzntgf-shard-00-00.mkgycxh.mongodb.net:27017,ac-euzntgf-shard-00-01.mkgycxh.mongodb.net:27017,ac-euzntgf-shard-00-02.mkgycxh.mongodb.net:27017/?ssl=true&replicaSet=atlas-cf4bto-shard-0&authSource=admin&appName=chatapp";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    await client.close();
  }
}
run().catch(console.dir);

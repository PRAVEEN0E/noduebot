import 'dotenv/config';
import { PrismaClient } from '../src/generated/noduenest';

/**
 * Seeds syllabusText for subjects that have an empty or null syllabus.
 * Run: npx ts-node scripts/seed-syllabus.ts
 */
const SYLLABI: Record<string, string> = {
  '23AML061': `UNIT I – Introduction to Blockchain: Evolution of blockchain, Distributed Ledger Technology (DLT), Cryptographic hashing (SHA-256), Consensus mechanisms (PoW, PoS, DPoS), Bitcoin architecture and mining.\\n\\nUNIT II – Ethereum & Smart Contracts: Ethereum virtual machine (EVM), Solidity programming basics, Smart contract lifecycle, Gas mechanism, ERC-20 & ERC-721 token standards.\\n\\nUNIT III – Blockchain Platforms: Hyperledger Fabric architecture, Corda framework, Permissioned vs Permissionless blockchains, Enterprise blockchain use cases, Multi-chain interoperability.\\n\\nUNIT IV – Security & Privacy: Digital signatures and PKI, Wallet types (hot/cold), Blockchain attacks (51% attack, Sybil, Eclipse), Privacy-preserving techniques (zero-knowledge proofs).\\n\\nUNIT V – Applications & Future Trends: Blockchain in supply chain, Healthcare, DeFi (Decentralized Finance), NFTs and DAOs, CBDCs, Web3 ecosystem, Scalability challenges.`,
  'CS201': `UNIT I – Arrays and Linked Lists: Array operations, singly/doubly linked lists, circular linked lists, time and space complexity analysis.\\n\\nUNIT II – Stacks and Queues: Stack applications (expression evaluation, parenthesis matching), Queue types (simple, circular, priority), Dequeue.\\n\\nUNIT III – Trees: Binary trees, binary search trees, AVL trees, heaps, tree traversals (inorder, preorder, postorder).\\n\\nUNIT IV – Graphs: Graph representations (adjacency matrix/list), BFS, DFS, Dijkstra shortest path, minimum spanning tree (Prim, Kruskal).\\n\\nUNIT V – Hashing and Sorting: Hash functions, collision resolution (chaining, open addressing), Sorting algorithms (quicksort, mergesort, heapsort), time complexity comparison.`,
  'CS202': `UNIT I – Database Concepts: DBMS architecture, ER model, entity-relationship diagrams, relational model, keys (primary, foreign, candidate).\\n\\nUNIT II – SQL: DDL, DML, joins (inner, outer, natural), subqueries, views, stored procedures.\\n\\nUNIT III – Normalization: Functional dependencies, 1NF, 2NF, 3NF, BCNF decomposition, loss-less join and dependency preservation.\\n\\nUNIT IV – Transactions & Concurrency: ACID properties, serializability, concurrency control (two-phase locking, timestamp ordering), deadlock detection and recovery.\\n\\nUNIT V – Storage & Indexing: File organization, indexing (B+ tree, hashing), query optimization, cost estimation.`,
};

async function main() {
  const prisma = new PrismaClient();
  try {
    for (const [code, syllabus] of Object.entries(SYLLABI)) {
      const subject = await prisma.subject.findFirst({ where: { code } });
      if (!subject) {
        console.log(`Subject ${code} not found — skipping.`);
        continue;
      }
      if (subject.syllabusText && subject.syllabusText.trim().length > 50) {
        console.log(`Subject ${code} already has syllabus (${subject.syllabusText.length} chars) — skipping.`);
        continue;
      }
      await prisma.subject.update({
        where: { id: subject.id },
        data: { syllabusText: syllabus },
      });
      console.log(`Seeded syllabus for ${code} (${subject.name}) — ${syllabus.length} chars`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);

// KOS Knowledge Graph Schema
// Run against Neo4j to initialize constraints and indexes

CREATE CONSTRAINT entity_id IF NOT EXISTS FOR (n:Entity) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT concept_name IF NOT EXISTS FOR (n:Concept) REQUIRE n.name IS UNIQUE;
CREATE CONSTRAINT person_name IF NOT EXISTS FOR (n:Person) REQUIRE n.name IS UNIQUE;

CREATE INDEX entity_type_idx IF NOT EXISTS FOR (n:Entity) ON (n.type);
CREATE INDEX entity_embedding_idx IF NOT EXISTS FOR (n:Entity) ON (n.embedding);

// Entity types: Concept, Project, Person, Organization, Document, Task
// Relationship types: RELATED_TO, DEPENDS_ON, CREATED_BY, BELONGS_TO, REFERENCES, DERIVED_FROM

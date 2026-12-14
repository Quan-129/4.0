import {createMapQuizDomain} from './garden-map-quiz-domain.ts';
import {projectTopics,projectQuestions,projectKnowledgeNodes,projectQuestionNodes} from './im1025-map-data.ts';
export const projectMapQuizDomain=createMapQuizDomain(projectQuestions,projectTopics,projectKnowledgeNodes,projectQuestionNodes);

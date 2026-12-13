import {createMapQuizDomain} from './garden-map-quiz-domain.ts';
import {marketingTopics,marketingQuestions,marketingKnowledgeNodes,marketingQuestionNodes} from './im1019-map-data.ts';
export const marketingMapQuizDomain=createMapQuizDomain(marketingQuestions,marketingTopics,marketingKnowledgeNodes,marketingQuestionNodes);

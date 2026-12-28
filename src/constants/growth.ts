type TreeStageInfo = {
  stage: number;
  stageLabel: string;
  treeImageSrc: string;
  humidityRangeLabel: string;
  minHumidity: number;
};

const TREE_STAGES: TreeStageInfo[] = [
  {
    stage: 1,
    stageLabel: '마른 나무',
    treeImageSrc: '/images/1st_tree.svg',
    humidityRangeLabel: '20% 미만',
    minHumidity: 0,
  },
  {
    stage: 2,
    stageLabel: '보통 나무',
    treeImageSrc: '/images/2nd_tree.svg',
    humidityRangeLabel: '20 ~ 44%',
    minHumidity: 20,
  },
  {
    stage: 3,
    stageLabel: '도토리 나무',
    treeImageSrc: '/images/3rd_tree.svg',
    humidityRangeLabel: '45 ~ 59%',
    minHumidity: 45,
  },
  {
    stage: 4,
    stageLabel: '풍성한 도토리 나무',
    treeImageSrc: '/images/4th_tree.svg',
    humidityRangeLabel: '60% 이상',
    minHumidity: 60,
  },
];

function getTreeStageByHumidity(humidity: number): TreeStageInfo {
  return (
    [...TREE_STAGES]
      .reverse()
      .find((treeStage) => humidity >= treeStage.minHumidity) ?? TREE_STAGES[0]
  );
}

export { getTreeStageByHumidity, TREE_STAGES };

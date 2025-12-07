const handleRoadmapComplete = async (data: { goal: string; level: string }) => {
  try {
    setLoadingRoadmap(true);
    const res = await userAPI.generateRoadmap(data.goal);
    if (res.data) {
      toast.success("Roadmap generated successfully!");
      // Fetch the new roadmap
      const roadmapRes = await userAPI.getRoadmap();
      if (roadmapRes.data) {
        setRoadmap(roadmapRes.data);
      }
    }
  } catch (error) {
    console.error("Failed to generate roadmap:", error);
    toast.error("Failed to generate roadmap");
  } finally {
    setLoadingRoadmap(false);
  }
};

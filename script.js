const EDUCATION_URL = 'https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/for_user_education.json';
const COUNTY_URL = 'https://cdn.freecodecamp.org/testable-projects-fcc/data/choropleth_map/counties.json';

const width = 960;
const height = 600;

const svg = d3.select("#choropleth");
const tooltip = d3.select("#tooltip");

Promise.all([
  d3.json(COUNTY_URL),
  d3.json(EDUCATION_URL)
]).then(([countyData, educationData]) => {
  const eduMap = new Map(educationData.map(d => [d.fips, d]));

  const colorScale = d3.scaleThreshold()
    .domain([10, 20, 30, 40])
    .range(d3.schemeBlues[5]);

  const path = d3.geoPath();

  const counties = topojson.feature(countyData, countyData.objects.counties).features;

  svg.selectAll("path")
    .data(counties)
    .enter()
    .append("path")
    .attr("class", "county")
    .attr("d", path)
    .attr("fill", d => {
      const edu = eduMap.get(d.id);
      return edu ? colorScale(edu.bachelorsOrHigher) : "#ccc";
    })
    .attr("data-fips", d => d.id)
    .attr("data-education", d => eduMap.get(d.id)?.bachelorsOrHigher || 0)
    .on("mouseover", function (event, d) {
      const edu = eduMap.get(d.id);
      tooltip.style("display", "block")
        .style("left", event.pageX + 10 + "px")
        .style("top", event.pageY - 30 + "px")
        .attr("data-education", edu?.bachelorsOrHigher || 0)
        .html(`${edu?.area_name}, ${edu?.state}: ${edu?.bachelorsOrHigher}%`);
    })
    .on("mouseout", () => tooltip.style("display", "none"));

  // Legend
  const legendWidth = 300;
  const legendHeight = 30;

  const legendThreshold = d3.scaleThreshold()
    .domain(colorScale.domain())
    .range(colorScale.range());

  const legendX = d3.scaleLinear()
    .domain([d3.min(colorScale.domain()), d3.max(colorScale.domain())])
    .range([0, legendWidth]);

  const legendSvg = d3.select("#legend")
    .append("svg")
    .attr("width", legendWidth + 50)
    .attr("height", 50)
    .attr("id", "legend");

  const legend = legendSvg.selectAll("g")
    .data(legendThreshold.range().map(color => {
      const d = legendThreshold.invertExtent(color);
      return { color, start: d[0], end: d[1] };
    }))
    .enter()
    .append("g");

  legend.append("rect")
    .attr("x", d => legendX(d.start))
    .attr("y", 0)
    .attr("width", d => legendX(d.end) - legendX(d.start))
    .attr("height", legendHeight)
    .attr("fill", d => d.color);

  legendSvg.append("g")
    .attr("transform", `translate(0, ${legendHeight})`)
    .call(d3.axisBottom(legendX)
      .tickSize(13)
      .tickValues(colorScale.domain())
      .tickFormat(d => d + "%")
    );
});
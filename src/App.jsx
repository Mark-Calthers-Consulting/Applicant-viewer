import { useEffect, useMemo, useState } from 'react'
import Papa from 'papaparse';
import './App.css'
import UserCard from './components/UserCard';
import Modal from './components/Modal';
import Pagination from './components/Pagination';
import Dropdown from './components/Dropdown';
import DirectoryHero from './components/DirectoryHero';
import { Search } from 'lucide-react';
import { getAgeFromDOB } from './util/helpers';
import { sortApplicants } from './util/sortApplicants';
import { getDirectoryMetrics } from './util/getDirectoryMetrics';

function App() {
  const [searchValue, setSearchValue] = useState('')
  const [originalData, setOriginalData] = useState([]);
  const [filteredData, setFilteredData] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [dataError, setDataError] = useState(false)
  const [selectedUser, setSelectedUser] = useState()
  const [modalOpen, setModalOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [sortOrder, setSortOrder] = useState('newest')
  const [filters, setFilters] = useState({
    position: '',
    gender: '',
    ageRange: '',
    maritalStatus: '',
    highestQualification: '',
    yearCompletedNYSC: '',
    postNYSCYears: '',
  })

  const numberperpage = 20

  const numberOfPages = Math.ceil(filteredData.length / numberperpage)

  const sortedData = useMemo(() => sortApplicants(filteredData, sortOrder), [filteredData, sortOrder])
  const metrics = useMemo(() => getDirectoryMetrics(originalData), [originalData])
  const displayedData = sortedData.slice(((page - 1) * numberperpage), (page * numberperpage))

  const fetchData = async () => {
    setIsLoading(true)
    setDataError(false)
    try {
      const response = await fetch('https://docs.google.com/spreadsheets/d/e/2PACX-1vQwLT2IUc8vWOrBFQmepClyimstsFQwT1oiCH8xTHbrSNi3-_4uKTYySEmbiPp6UW2-QD4HKtuvRTqq/pub?output=csv')
      if (!response.ok) throw new Error('Unable to load the applicant sheet')

      const csvText = await response.text()

      const parsed = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
      });
      if (!parsed.meta.fields?.includes('Timestamp') || !parsed.meta.fields?.includes('Surname')) {
        throw new Error('The applicant sheet is unavailable')
      }
      setOriginalData(parsed.data)
      setFilteredData(parsed.data)
    } catch {
      setDataError(true)
    } finally {
      setIsLoading(false)
    }
  }


  const handleSearch = (value) => {
    setPage(1)
    setSearchValue(value)
    filterData(filters, value)
  }

  const handleCardClick = (data) => {
    setSelectedUser(data)
    setModalOpen(true)
  }

  const changePage = (page) => {
    setPage(page)
  }



  const filterData = (updatedFilters, currentSearch = searchValue) => {
    setFilteredData(originalData)
    let result = [...originalData]

    if (currentSearch && currentSearch.trim()) {
      result = result.filter((person) => {
        const name = (person.Surname + ' ' + person['Other Names']).toLowerCase()
        return name.includes(currentSearch.toLowerCase())
      })
    }


    result = result.filter(app => {
      const age = getAgeFromDOB(app['Date of Birth']);
      let ageMatch = true;

      if (updatedFilters.ageRange) {
        if (updatedFilters.ageRange === '18-24') ageMatch = age >= 18 && age <= 24;
        else if (updatedFilters.ageRange === '25-34') ageMatch = age >= 25 && age <= 34;
        else if (updatedFilters.ageRange === '35-44') ageMatch = age >= 35 && age <= 44;
        else if (updatedFilters.ageRange === '45-54') ageMatch = age >= 45 && age <= 54;
        else if (updatedFilters.ageRange === '55+') ageMatch = age >= 55;
      }

      return (
        (!updatedFilters.gender || app['Gender'] === updatedFilters.gender) &&
        (!updatedFilters.position || app['Position Applying for'] === updatedFilters.position) &&
        ageMatch &&
        (!updatedFilters.maritalStatus || app['Marital Status'] === updatedFilters.maritalStatus) &&
        (!updatedFilters.highestQualification ||
          (app['Highest Educational Qualification'] &&
            updatedFilters.highestQualification.toLowerCase().includes(app['Highest Educational Qualification'].toLowerCase()))
        ) &&
        (!updatedFilters.yearCompletedNYSC || app['Year Completed NYSC'] == updatedFilters.yearCompletedNYSC) &&
        // (!updatedFilters.postNYSCYears || app['How many years post NYSC experience do you have?'] == updatedFilters.postNYSCYears)
        (!updatedFilters.postNYSCYears ||
          app['How many years post NYSC experience do you have?'] === updatedFilters.postNYSCYears ||
          (
            updatedFilters.postNYSCYears === '10 to 15 years' &&
            app['How many years post NYSC experience do you have?'] === 'More than 10 years'
          )
        )
      );
    });

    setFilteredData(result);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    const updated = { ...filters, [name]: value };
    setPage(1)
    setFilters(updated)
    filterData(updated, searchValue)
  }

  const handleSortChange = (e) => {
    setSortOrder(e.target.value)
    setPage(1)
  }

  const clearFilters = () => {
    setPage(1)
    setSearchValue('');

    setFilters({
      gender: '',
      position: '',
      ageRange: '',
      maritalStatus: '',
      highestQualification: '',
      postNYSCYears: '',
      yearCompletedNYSC: '',
    });

    setFilteredData(originalData);
  }




  useEffect(() => {
    fetchData()
  }, [])

  return (
    <>
      <header className='header'>
        <DirectoryHero metrics={metrics} isLoading={isLoading} hasError={dataError} />
        <section className="directory-controls" aria-label="Search and filter applicants">
          {dataError && (
            <div className="data-error" role="alert">
              <p>We could not load the applicant pool. Please try again.</p>
              <button type="button" onClick={fetchData}>Try again</button>
            </div>
          )}
          <div className="filters">
            <div className="search-container">
              <Search className="search-icon" size={20} />
              <input
                type="text"
                placeholder="Search for a candidate"
                value={searchValue}
                className="search-input"
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <div className="filter-container">
              <div className="">
                <Dropdown label="Position" name="position" id="position" value={filters.position} onChange={handleFilterChange}>
                  <option value="">Any position</option>
                  <option value="Business Developer (NBC)">Business Developer (NBC)</option>
                  <option value="Canvasser (NBC)">Canvasser (NBC)</option>
                  <option value="Merchandiser (NBC)">Merchandiser (NBC)</option>
                  <option value="HR & Office Admin Lagos (MCC)">HR & Office Admin Lagos (MCC)</option>
                  <option value="Accountant (MCC)">Accountant (MCC)</option>
                  <option value="Business and Customer Success Executive (MCC)">
                    Business and Customer Success Executive (MCC)
                  </option>
                  <option value="Customer Experience Officer (MCC)">Customer Experience Officer (MCC)</option>
                  <option value="HR & Office Admin Abuja (MCC)">HR & Office Admin Abuja (MCC)</option>
                  <option value="Sales Supervisor (NB)">Sales Supervisor (NB)</option>
                  <option value="Learning and Development Coordinator (MCC)">Learning and Development Coordinator (MCC)</option>

                  <option value="Sales Partner(Wema Bank)">Sales Partner(Wema Bank)</option>
                  <option value="Tele-Sales Supervisor (NB)">Tele-Sales Supervisor (NB)</option>
                  <option value="Social Media & Content Executive">Social Media & Content Executive</option>
                  <option value="IT Support Officer">IT Support Officer</option>

                  <option value="Graduate Trainees">Graduate Trainees</option>
                  <option value="Office Assistants">Office Assistants</option>
                  <option value="Business Development Executive (MCC)">Business Development Executive (MCC)</option>
                  <option value="Motorised Sales Representative">Motorised Sales Representative</option>

                </Dropdown>
              </div>

              <div className="">
                <Dropdown label="Gender" name="gender" id="gender" value={filters.gender} onChange={handleFilterChange}>
                  <option value="">Any gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </Dropdown>
              </div>

              <div>
                <Dropdown label="Age" name="ageRange" value={filters.ageRange} onChange={handleFilterChange}>
                  <option value="">Any age</option>
                  <option value="18-24">18-24 years</option>
                  <option value="25-34">25-34 years</option>
                  <option value="35-44">35-44 years</option>
                  <option value="45-54">45-54 years</option>
                  <option value="55+">55+ years</option>
                </Dropdown>
              </div>




              <div>
                <Dropdown label="Marital status" name="maritalStatus" value={filters.maritalStatus} onChange={handleFilterChange}>
                  <option value="">Any marital status</option>
                  {Array.from(new Set(originalData.map(item => item['Marital Status'])))
                    .filter(Boolean)
                    .map((status, index) => (
                      <option key={index} value={status}>{status}</option>
                    ))}
                </Dropdown>
              </div>

              <div>
                <Dropdown label="Qualification" name="highestQualification" value={filters.highestQualification} onChange={handleFilterChange}>
                  <option value="">Any qualification</option>
                  <option value="SSCE, First School Leaving Certificate">SSCE, First School Leaving Certificate</option>
                  <option value="Diploma, NCE, OND">Diploma, NCE, OND</option>
                  <option value="B.Edu, BSc. B.Tech, B.A., HND, LLB">B.Edu, BSc. B.Tech, B.A., HND, LLB</option>
                  <option value="PGD">PGD</option>
                  <option value="MSc., MBA, LLM">MSc., MBA, LLM</option>
                  <option value="PHD">PHD</option>
                </Dropdown>
              </div>

              <div>
                <Dropdown label="Post NYSC experience" name="postNYSCYears" value={filters.postNYSCYears} onChange={handleFilterChange}>
                  <option value="">Any experience</option>
                  <option value="1 to 2 years">1 to 2 years</option>
                  <option value="3 to 5 years">3 to 5 years</option>
                  <option value="5 to 10 years">5 to 10 years</option>
                  <option value="10 to 15 years">10 to 15 years</option>
                  <option value="More than 15 years">More than 15 years</option>
                  <option value="More than 20 years">More than 20 years</option>
                </Dropdown>
              </div>

              <div className="filter-field">
                <label htmlFor="year-completed-nysc">NYSC completion year</label>
                <input className="year-input" type="number" placeholder="Any year" value={filters.yearCompletedNYSC} onChange={handleFilterChange} name="yearCompletedNYSC" id="year-completed-nysc" />
              </div>

              <div>
                <Dropdown
                  label="Application date"
                  value={filters.dateRange}
                  onChange={(e) =>
                    setFilters({ ...filters, dateRange: e.target.value })
                  }
                >
                  <option value="">All time</option>
                  <option value="7d">Last 7 days</option>
                  <option value="1m">Last 1 month</option>
                  <option value="3m">Last 3 months</option>
                  <option value="1y">Last 1 year</option>
                </Dropdown>
              </div>


            </div>
          </div>

          <div className="filter-actions">
            <div className="sort-container">
              <Dropdown inline label="Sort by" id="sort-order" name="sortOrder" value={sortOrder} onChange={handleSortChange}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="name-asc">Name (A to Z)</option>
                <option value="name-desc">Name (Z to A)</option>
              </Dropdown>
            </div>
            <button type="button" className="clear-filters" onClick={clearFilters}>Clear filters</button>
          </div>
        </section>
      </header>


      <div className='user-list'>
        {displayedData.map((person, index) => (
          <div key={index} onClick={() => handleCardClick(person)}>
            <UserCard userData={person} />
          </div>
        ))}
      </div>
      <Modal modalData={selectedUser} isOpen={modalOpen} onClose={() => setModalOpen(false)} />

      {/* <div className='pagination'>
        {Array.from({ length: numberOfPages }, (_, index) => (
          <button key={index} onClick={() => console.log(`Page ${index + 1}`)}>
            {index + 1}
          </button>
        ))}
      </div> */}

      {numberOfPages > 0 && <Pagination numberOfPages={numberOfPages} currentPage={page} setCurrentPage={changePage} />}

    </>
  )
}

export default App
